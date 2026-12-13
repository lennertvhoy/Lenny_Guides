#!/usr/bin/env python3
"""Render the-last-light-audio-script.txt into a chaptered, loudness-normalized MP3 audio companion.

Uses Microsoft Edge Neural TTS (en-US-AndrewMultilingualNeural) with zero GPU/VRAM footprint,
honors [hoofdstuk ...] chapter markers and [pause ...ms/s] silences, embeds FFmpeg chapter metadata,
and writes both:
  - docs/assets/audio/the-last-light-audio-guide.mp3
  - docs/assets/audio/the-last-light-chapters.json (exact ffprobe-verified timestamps & size)
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
SITE_ROOT = SCRIPT_DIR.parent.parent
AUDIO_DIR = SITE_ROOT / "docs" / "assets" / "audio"

DEFAULT_SCRIPT = SCRIPT_DIR / "the-last-light-audio-script.txt"
DEFAULT_OUT = AUDIO_DIR / "the-last-light-audio-guide.mp3"
DEFAULT_MANIFEST = AUDIO_DIR / "the-last-light-chapters.json"
DEFAULT_VOICE = "en-US-AndrewMultilingualNeural"
DEFAULT_CACHE = Path.home() / ".cache" / "last-light-audio-segs"

CHAPTER_RE = re.compile(r"^\[hoofdstuk\s+(.+?)\]\s*$", re.I)
PAUSE_RE = re.compile(r"^\[pause\s+([0-9.]+)\s*(ms|s)\]\s*$", re.I)

CHAPTER_META = [
    {
        "num": 1,
        "short": "Prologue & Introduction",
        "title": "1. Prologue & Introduction — The Question Is Not Replacement",
        "href": "front-matter/",
    },
    {
        "num": 2,
        "short": "Part I · Diagnosis",
        "title": "2. Part I — The Mirror, The Delegate, Cognitive Debt & The Procedure",
        "href": "part-1-diagnosis/",
    },
    {
        "num": 3,
        "short": "Part II · Inside the Mind",
        "title": "3. Part II — Upward Migration, The New Bottleneck, Deep Work & State",
        "href": "part-2-the-mind/",
    },
    {
        "num": 4,
        "short": "Part III (A) · Delegation & Map",
        "title": "4. Part III (A) — Conscious Delegation, Cost of Refusal, The Map & Homesteading",
        "href": "part-3-practical-core/#chapter-9-conscious-delegation",
    },
    {
        "num": 5,
        "short": "Part III (B) · Verify, SDD & Teaching",
        "title": "5. Part III (B) — Verification, State Driven Development & Insight-Proof Teaching",
        "href": "part-3-practical-core/#chapter-13-verification",
    },
    {
        "num": 6,
        "short": "Part IV · Civilizational Horizon",
        "title": "6. Part IV — The Successor Environment, Governance, After Work & Worthy Ancestors",
        "href": "part-4-civilizational-horizon/",
    },
    {
        "num": 7,
        "short": "Part V · Last Light & Ancestry",
        "title": "7. Part V — Last Light Practices, The Edge & Ancestry",
        "href": "part-5-culmination/",
    },
    {
        "num": 8,
        "short": "Appendices A–G · Toolkits",
        "title": "8. Operational Toolkits — Walking Through Appendices A through G",
        "href": "appendix-a-decision-tree/",
    },
]


def resolve_edge_tts() -> str:
    preferred = Path("/home/ff/.local/bin/edge-tts")
    if preferred.is_file():
        return str(preferred)
    found = shutil.which("edge-tts")
    if found:
        return found
    raise FileNotFoundError("edge-tts executable not found")


def parse_script(path: Path) -> list[tuple[str, list[tuple[str, str | float]]]]:
    """Return list of (chapter_title, [(kind, value), ...]) where kind is 'text' or 'pause'."""
    chapters: list[tuple[str, list[tuple[str, str | float]]]] = []
    cur_title = "Introduction"
    cur_items: list[tuple[str, str | float]] = []
    buf: list[str] = []

    def flush_text() -> None:
        if buf:
            text = " ".join(buf).strip()
            if text:
                cur_items.append(("text", text))
            buf.clear()

    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            flush_text()
            continue
        mc = CHAPTER_RE.match(line)
        if mc:
            flush_text()
            if cur_items:
                chapters.append((cur_title, cur_items))
                cur_items = []
            cur_title = mc.group(1).strip()
            continue
        mp = PAUSE_RE.match(line)
        if mp:
            flush_text()
            val = float(mp.group(1))
            sec = val / 1000.0 if mp.group(2).lower() == "ms" else val
            cur_items.append(("pause", sec))
            continue
        buf.append(line)

    flush_text()
    if cur_items:
        chapters.append((cur_title, cur_items))
    return chapters


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def probe_mp3_full(path: Path) -> dict:
    raw = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_chapters",
            "-show_format",
            str(path),
        ],
        text=True,
    )
    return json.loads(raw)


def make_silence(out_wav: Path, seconds: float) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{seconds:.3f}",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


def synth_text(
    text: str,
    out_wav: Path,
    voice: str,
    rate: str,
    edge_tts_bin: str,
    cache_dir: Path | None = None,
) -> None:
    key = hashlib.sha256(f"{voice}|{rate}|{text}".encode("utf-8")).hexdigest()[:24]
    cached = (cache_dir / f"{key}.wav") if cache_dir else None
    if cached and cached.is_file() and cached.stat().st_size > 1024:
        out_wav.write_bytes(cached.read_bytes())
        return
    mp3_tmp = out_wav.with_suffix(".raw.mp3")
    txt_tmp = out_wav.with_suffix(".txt")
    clean = (
        text.replace("\u2014", ", ")
        .replace("\u2013", " to ")
        .replace("\u2018", "'")
        .replace("\u2019", "'")
        .replace("\u201c", '"')
        .replace("\u201d", '"')
    )
    txt_tmp.write_text(clean, encoding="utf-8")
    last_err = ""
    for attempt in range(12):
        r = subprocess.run(
            [
                edge_tts_bin,
                "--voice",
                voice,
                f"--rate={rate}",
                "--file",
                str(txt_tmp),
                "--write-media",
                str(mp3_tmp),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if r.returncode == 0 and mp3_tmp.is_file() and mp3_tmp.stat().st_size > 200:
            time.sleep(0.6)
            break
        last_err = (r.stderr or r.stdout).strip()
        time.sleep(min(25.0, 2.0 * (1.5 ** attempt)))
    else:
        raise RuntimeError(f"edge-tts failed after 12 attempts on {text[:80]!r}: {last_err}")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(mp3_tmp),
            "-ar",
            "24000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )
    if cached:
        cached.parent.mkdir(parents=True, exist_ok=True)
        cached.write_bytes(out_wav.read_bytes())
    mp3_tmp.unlink(missing_ok=True)
    txt_tmp.unlink(missing_ok=True)


def escape_ffmeta(s: str) -> str:
    return s.replace("\\", "\\\\").replace("=", "\\=").replace(";", "\\;").replace("#", "\\#").replace("\n", " ")


def render(
    script: Path,
    out_mp3: Path,
    manifest_path: Path,
    voice: str = DEFAULT_VOICE,
    rate: str = "-3%",
    bitrate: str = "96k",
    workers: int = 3,
    cache_dir: Path = DEFAULT_CACHE,
) -> None:
    edge_tts_bin = resolve_edge_tts()
    chapters = parse_script(script)
    if len(chapters) != len(CHAPTER_META):
        raise ValueError(f"Expected {len(CHAPTER_META)} chapters in {script.name}, found {len(chapters)}")
    print(f"Parsed {len(chapters)} chapters from {script.name}", flush=True)

    unique_texts: list[str] = []
    seen_texts: set[str] = set()
    for title, items in chapters:
        hdr = f"Chapter {title}."
        if hdr not in seen_texts:
            seen_texts.add(hdr)
            unique_texts.append(hdr)
        for kind, val in items:
            if kind == "text":
                s = str(val)
                if s not in seen_texts:
                    seen_texts.add(s)
                    unique_texts.append(s)

    print(f"Synthesizing {len(unique_texts)} spoken blocks ({workers} workers, cached at {cache_dir})...", flush=True)
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="last-light-audio-") as tmp:
        tdir = Path(tmp)

        def _warm(idx_text: tuple[int, str]) -> None:
            idx, txt = idx_text
            synth_text(txt, tdir / f"warm_{idx:04d}.wav", voice, rate, edge_tts_bin, cache_dir=cache_dir)
            if (idx + 1) % 15 == 0 or idx + 1 == len(unique_texts):
                print(f"  warmed {idx + 1}/{len(unique_texts)}", flush=True)

        with ThreadPoolExecutor(max_workers=workers) as pool:
            list(pool.map(_warm, enumerate(unique_texts)))

        concat_files: list[Path] = []
        chapter_bounds: list[tuple[dict, float, float]] = []
        cursor = 0.0
        seg_idx = 0

        for ci, (spoken_title, items) in enumerate(chapters, 1):
            meta = CHAPTER_META[ci - 1]
            ch_start = cursor
            if ci > 1:
                sil = tdir / f"seg_{seg_idx:04d}.wav"
                make_silence(sil, 0.6)
                concat_files.append(sil)
                cursor += probe_duration(sil)
                seg_idx += 1

            hdr_wav = tdir / f"seg_{seg_idx:04d}.wav"
            synth_text(f"Chapter {spoken_title}.", hdr_wav, voice, rate, edge_tts_bin, cache_dir=cache_dir)
            concat_files.append(hdr_wav)
            cursor += probe_duration(hdr_wav)
            seg_idx += 1

            gap_wav = tdir / f"seg_{seg_idx:04d}.wav"
            make_silence(gap_wav, 0.9)
            concat_files.append(gap_wav)
            cursor += probe_duration(gap_wav)
            seg_idx += 1

            for kind, val in items:
                wav = tdir / f"seg_{seg_idx:04d}.wav"
                if kind == "pause":
                    make_silence(wav, float(val))
                else:
                    synth_text(str(val), wav, voice, rate, edge_tts_bin, cache_dir=cache_dir)
                dur = probe_duration(wav)
                concat_files.append(wav)
                cursor += dur
                seg_idx += 1

                if kind == "text":
                    br = tdir / f"seg_{seg_idx:04d}.wav"
                    make_silence(br, 0.45)
                    concat_files.append(br)
                    cursor += probe_duration(br)
                    seg_idx += 1

            chapter_bounds.append((meta, ch_start, cursor))
            print(f"  [{ci}/{len(chapters)}] {meta['title']} ({(cursor - ch_start)/60:.2f} min)", flush=True)

        concat_list = tdir / "concat.txt"
        concat_list.write_text("\n".join(f"file '{p}'" for p in concat_files) + "\n", encoding="utf-8")

        meta_lines = [
            ";FFMETADATA1",
            "title=" + escape_ffmeta("The Last Light — Spoken Audio Companion"),
            "artist=" + escape_ffmeta("Lennert Van Hoyweghen (@lennertvhoy)"),
            "album=" + escape_ffmeta("The Last Light: How to Stay Human When Everything Can Be Outsourced"),
            "comment=" + escape_ffmeta("CC BY-SA 4.0 · https://lennertvhoy.github.io/Lenny_Guides/book/"),
        ]
        for meta, start_s, end_s in chapter_bounds:
            meta_lines += [
                "[CHAPTER]",
                "TIMEBASE=1/1000",
                f"START={int(round(start_s * 1000))}",
                f"END={int(round(end_s * 1000))}",
                "title=" + escape_ffmeta(meta["title"]),
            ]
        meta_path = tdir / "ffmetadata.txt"
        meta_path.write_text("\n".join(meta_lines) + "\n", encoding="utf-8")

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_list),
                "-i",
                str(meta_path),
                "-map_metadata",
                "1",
                "-map_chapters",
                "1",
                "-af",
                "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-c:a",
                "libmp3lame",
                "-b:a",
                bitrate,
                "-ac",
                "1",
                "-ar",
                "24000",
                str(out_mp3),
            ],
            check=True,
        )

    probed = probe_mp3_full(out_mp3)
    total_dur = round(float(probed["format"]["duration"]), 2)
    size_bytes = out_mp3.stat().st_size
    probed_chapters = probed.get("chapters", [])
    if len(probed_chapters) != len(CHAPTER_META):
        raise RuntimeError(f"Expected {len(CHAPTER_META)} embedded chapters in MP3, ffprobe returned {len(probed_chapters)}")

    manifest_chapters = []
    for idx, ch in enumerate(probed_chapters):
        meta = CHAPTER_META[idx]
        manifest_chapters.append(
            {
                "num": meta["num"],
                "start": round(float(ch["start_time"]), 2),
                "end": round(float(ch["end_time"]), 2),
                "short": meta["short"],
                "title": meta["title"],
                "href": meta["href"],
            }
        )

    manifest = {
        "title": "The Last Light — Spoken Audio Companion",
        "mp3": "the-last-light-audio-guide.mp3",
        "duration": total_dur,
        "size_bytes": size_bytes,
        "chapters": manifest_chapters,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"DONE: {out_mp3} ({size_bytes / (1024 * 1024):.2f} MiB, "
        f"{int(total_dur // 60)}:{int(total_dur % 60):02d}, {len(manifest_chapters)} chapters)\n"
        f"MANIFEST: {manifest_path}",
        flush=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser(description="Render The Last Light chaptered MP3 audio companion.")
    ap.add_argument("--script", type=Path, default=DEFAULT_SCRIPT)
    ap.add_argument("-o", "--output", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST)
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--rate", default="-3%")
    ap.add_argument("--bitrate", default="96k")
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--cache-dir", type=Path, default=DEFAULT_CACHE)
    ap.add_argument("--clean-cache", action="store_true", help="Remove temporary segment cache after rendering.")
    args = ap.parse_args()
    render(
        script=args.script,
        out_mp3=args.output,
        manifest_path=args.manifest,
        voice=args.voice,
        rate=args.rate,
        bitrate=args.bitrate,
        workers=args.workers,
        cache_dir=args.cache_dir,
    )
    if args.clean_cache and args.cache_dir.exists():
        shutil.rmtree(args.cache_dir)
        print(f"Cleaned temporary segment cache: {args.cache_dir}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
