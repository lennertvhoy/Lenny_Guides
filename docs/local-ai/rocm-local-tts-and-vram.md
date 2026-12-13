---
description: Socket-activated AMD ROCm local neural TTS with VoxCPM2—covering kv_cache=1024 speedups, RX 7800 XT 16 GiB VRAM budgets, SpeechML normalization, and Whisper WER benchmarks.
---

# Local Neural TTS on AMD ROCm (Zero Cloud, Zero Idle VRAM)

A socket-activated neural text-to-speech pipeline on Linux and AMD ROCm (`gfx1101`, RX 7800 XT 16 GB) using OpenBMB VoxCPM2, a ~20 ms stdlib client, SpeechML chaptered rendering, and deterministic RAM/VRAM admission guards.

## Problem

Running neural TTS locally on a daily-driver workstation usually fails in one of two ways:

1. **Cold CLI imports on every call:** Importing PyTorch and loading a 2B-parameter model on every `say` invocation takes tens of seconds before a single syllable plays.
2. **Always-on VRAM squatting:** Leaving the TTS server loaded permanently ties up ~8.2–10 GiB of VRAM and ~3.6 GB of system RAM even when idle, colliding with games, local LLMs, or GPU compute jobs.

At default settings on ROCm, VoxCPM2 also runs near real-time (`RTF ~0.96–1.03`) because its static 8192-position KV cache forces an fp32 batched GEMM over the full buffer every step (~32% of GPU step time). Without cache relocation and cgroup tuning, cold starts also hit `/tmp` `ENOSPC` errors on small tmpfs mounts and double in load time under aggressive `MemoryHigh` throttling.

## What actually works

Split the stack into a zero-import ~20 ms stdlib client (`say`, `gpu-tts`, `tts-render`) and a `systemd` socket-activated Python/PyTorch daemon (`rocm-gpu-tts.socket` -> `rocm-gpu-tts.service`) that loads VoxCPM2 on first request and exits after 20 minutes of inactivity.

```mermaid
flowchart LR
    CLI["say / gpu-tts / tts-render (~20 ms stdlib)"] -->|"Unix socket ($XDG_RUNTIME_DIR/rocm-gpu-tts.sock)"| GUARD["Admission Guard (/proc/meminfo, DRM VRAM, busy hook)"]
    GUARD -->|"Allowed"| DAEMON["VoxCPM2 Daemon (bf16, kv_cache=1024)"]
    DAEMON -->|"Live s16le PCM (pre-empts batch ~0.15 s)"| PLAY["paplay / pw-cat / ffplay"]
    DAEMON -->|"Batch 48 kHz WAV"| FFMPEG["ffmpeg loudnorm + chapter metadata"]
    CLI -.->|"Fallback 1 (optional, online)"| EDGE["Edge Neural TTS"]
    CLI -.->|"Fallback 2 (optional, offline CPU)"| PIPER["Piper CPU TTS"]
```

Four design choices make this reliable on a desktop GPU:

1. **Resize VoxCPM2's static KV cache from `8192` to `1024`:** Setting `kv_cache = 1024` across both language models alongside `MIOPEN_FIND_MODE=FAST` and `TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1` drops real-time factor from `~1.0` to **`0.38–0.42`** (~2.6× faster) on an RX 7800 XT while still supporting ~60-second chunks. Shrinking further to `512` or `768` yielded no extra speedup.
2. **DRM sysfs + RAM admission guards:** Before starting or serving GPU synthesis, `guard.py` checks for a manual hold file (`gpu-tts hold`), runs an optional `busy_command` hook (JSON `{"busy": true}` or non-zero exit status for gaming/LLM yield), reads `/proc/meminfo` (`MemAvailable >= 3.0 GiB`), and inspects `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (`>= 10.0 GiB` free VRAM). When blocked, the client falls back transparently along `gpu -> edge -> piper`.
3. **Interactive pre-emption:** While `tts-render` runs a long batch job (e.g., a 31-minute document), live `say` requests pre-empt at chunk boundaries (`0.12–0.17 s` to first audio) and the batch job resumes cleanly afterwards.
4. **SpeechML and hot-reloaded lexicons:** Plain text, Markdown cleanup, Dutch/English number/unit/currency normalization, an SSML subset (`<speak>`, `<break>`, `<sub>`, `<say-as>`, `<lang>`, `<voice>`, `<prosody>`, `<mark>`), plain-text shorthands (`[pause 800ms]`, `[chapter Title]`), and a hot-reloaded `lexicon.tsv` all run in pure Python before hitting the model.

### RX 7800 XT (16 GiB) VRAM Budget Breakdown

| Daemon state | VRAM used (`mem_info_vram_used`) | System RAM (RSS) | Notes |
|---|---:|---:|---|
| Idle (`rocm-gpu-tts.socket` listening only) | **0.0 GiB** | **0 MB** | Exits cleanly after 20 min idle; zero contention with games or LLMs |
| Admission guard floor (`min_free_vram_gib`) | requires `>= 10.0 GiB` free | requires `>= 3.0 GiB` avail | Checked via `/sys/class/drm` + `/proc/meminfo` before starting daemon |
| Loaded VoxCPM2 (`bf16`, `kv_cache=1024`) | **~8.2 GiB** | **~3.6 GiB** | `MemoryHigh=infinity`, hard `MemoryMax=12G` |
| Active synthesis peak (`6` steps, 48 kHz WAV) | **~9.4–10.0 GiB** | **~4.1 GiB** | Live `say` pre-empts batch jobs in `0.12–0.17 s` |

### SpeechML Input → Normalized Output Example

Before hitting VoxCPM2, the pure-Python SpeechML normalizer expands currency, units, abbreviations, chapter markers, and explicit pauses:

```text
# Input (SpeechML / plain shorthand):
[chapter Quota Guards]
Na 623 beurten kostte dat €14,80 per sessie. [pause 600ms]
Zie <sub alias="R O C m">ROCm</sub> 7.2 (<say-as interpret-as="characters">VRAM</say-as>: 16 GiB).

# Normalized text chunks sent to VoxCPM2 (chapter metadata stripped into ffmpeg):
Chunk 1 [chapter="Quota Guards"]: "Na zeshonderddrieëntwintig beurten kostte dat veertien euro tachtig per sessie."
Pause  : 600 ms silence inserted
Chunk 2: "Zie R O C m zeven punt twee (V R A M: zestien gibibyte)."
```

### Whisper WER benchmark methodology

Intelligibility is measured reproducibly rather than guessed by ear: synthesize a fixed corpus per engine, transcribe the output with Whisper `large-v3-turbo` on GPU, normalize numbers and domain respellings (such as `"kjoebit"` for `qubit`), and compute Word Error Rate (WER).

| Corpus & Engine (`RX 7800 XT`, ROCm 7.2, PyTorch 2.14.1) | Dutch WER | English WER | RTF |
|---|---|---|---|
| `corpus.json` (16 hard sentences: 10 NL, 6 EN) — Edge (`Arnaud` / `Andrew`) | 7.6 % | 1.2 % | 0.39 (incl. network) |
| `corpus.json` — Chatterbox multilingual (0.5B) | 12.8 % | 0.9 % | 1.11 |
| `corpus.json` — VoxCPM2 (6 steps, default `8192` KV cache) | 10.4 % | 0.0 % | 0.96 |
| `corpus2.json` (64 sentences: 40 NL, 24 EN) — Edge (`Arnaud` / `Andrew`) | 9.0 % | 1.7 % | — |
| `corpus2.json` — **VoxCPM2 (`kv_cache=1024`, ref + continuation)** | **8.6 %** | **1.2 %** | **0.38–0.42** |
| `corpus2.json` — VoxCPM2 (`kv_cache=1024`, reference audio only) | 10.6 % | 0.9 % | 0.38–0.42 |

Local VoxCPM2 matches cloud Edge neural voices on intelligibility across Dutch and English with zero external API calls.

## Config and commands

Install the systemd user units so the socket listens immediately without starting Python until the first speech request:

```ini
# ~/.config/systemd/user/rocm-gpu-tts.socket
[Unit]
Description=rocm-gpu-tts socket (local GPU text-to-speech, starts on first use)

[Socket]
ListenStream=%t/rocm-gpu-tts.sock
SocketMode=0600
TriggerLimitIntervalSec=10
TriggerLimitBurst=100

[Install]
WantedBy=sockets.target
```

```ini
# ~/.config/systemd/user/rocm-gpu-tts.service
[Unit]
Description=rocm-gpu-tts daemon (VoxCPM2 on GPU; exits when idle)
Requires=rocm-gpu-tts.socket
After=rocm-gpu-tts.socket
StartLimitIntervalSec=60
StartLimitBurst=30

[Service]
Type=simple
ExecStartPre=/usr/bin/mkdir -p %h/.local/share/rocm-gpu-tts/cache/tmp %h/.local/share/rocm-gpu-tts/cache/torchinductor %h/.local/share/rocm-gpu-tts/cache/triton
ExecStart=%h/.local/share/rocm-gpu-tts/venv/bin/python -m gpu_tts.daemon
Environment=ROCM_GPU_TTS_HOME=%h/.local/share/rocm-gpu-tts
Environment=PYTHONPATH=%h/.local/share/rocm-gpu-tts/src
Environment=HF_HOME=%h/.local/share/rocm-gpu-tts/hf
Environment=TMPDIR=%h/.local/share/rocm-gpu-tts/cache/tmp
Environment=TORCHINDUCTOR_CACHE_DIR=%h/.local/share/rocm-gpu-tts/cache/torchinductor
Environment=TRITON_CACHE_DIR=%h/.local/share/rocm-gpu-tts/cache/triton
Environment=HF_HUB_OFFLINE=1
Environment=TRANSFORMERS_OFFLINE=1
Environment=HF_HUB_DISABLE_TELEMETRY=1
Environment=MIOPEN_FIND_MODE=FAST
Environment=TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1
Environment=PYTHONUNBUFFERED=1
Environment=TORCHINDUCTOR_COMPILE_THREADS=1
Nice=5
# Avoid low MemoryHigh throttling during model load; enforce a hard ceiling instead
MemoryHigh=infinity
MemoryMax=12G
OOMPolicy=stop
TimeoutStartSec=600
Restart=no
```

Daemon, guard, and fallback configuration (`~/.config/rocm-gpu-tts/config.toml`):

```toml
[daemon]
idle_minutes = 20
steps = 6
kv_cache = 1024

[client]
order = ["gpu", "edge", "piper"]
player = "paplay"

[guard]
busy_command = ""
min_available_gib = 3.0
min_free_vram_gib = 10.0
yield_vram_gib = 1.0
```

Enable the socket, warm or inspect the daemon, render chaptered audio, and run the pure-Python CI checks:

```bash
systemctl --user daemon-reload
systemctl --user enable --now rocm-gpu-tts.socket

# Interactive speech & lifecycle control
say "Build finished. All checks passed."
gpu-tts status          # daemon state, DRM VRAM usage, active voices
gpu-tts stop            # immediate unload (frees ~8.2 GiB VRAM)
gpu-tts hold "gaming"   # block GPU daemon and route to fallback chain
gpu-tts release

# Chaptered MP3/M4A/OGG batch render via SpeechML
tts-render script.txt -o talk.mp3 --title "Workshop Notes"

# Pure-Python unit suite (no GPU or weights needed; requires num2words)
python3 -B -m unittest discover -s tests -v
```

### GPU Discovery & Admission Guard Check { #discovery }

When speech synthesis falls back to CPU/cloud or the GPU stays at `0%` utilization, inspect ROCm agent visibility and admission-guard thresholds before debugging PyTorch:

<!-- check-procedure -->
- **Check:** Run `rocminfo | grep -E 'Name:|Marketing Name:|Device Type:'` and `gpu-tts status` to verify the GPU agent is visible to your user (`render`/`video` groups) and passes the `/sys/class/drm` VRAM headroom floor (`>= 10.0 GiB` free).
- **Expected:** `rocminfo` lists your discrete GPU agent (e.g., `gfx1101`) alongside CPU agents, and `gpu-tts status` shows free VRAM above `min_free_vram_gib` with no active hold file.
- **If different:** If `rocminfo` prints only CPU agents or permission errors, verify `/dev/kfd` and `/dev/dri/renderD*` group membership (`id -nG`). If `rocminfo` sees the GPU but synthesis stays off-GPU, check for an active `gpu-tts hold`, a failing `busy_command`, or another process occupying VRAM below the 10 GiB admission guard.

## Failure modes and honest limits

- **Cold-start latency:** First activation after idle unload takes `36–62 s` on an RX 7800 XT while weights load and MIOpen initializes. While warming, either let the client fall back to `edge`/`piper` or pre-warm with `gpu-tts warm`.
- **Cgroup `MemoryHigh` throttling:** Setting a low `MemoryHigh` (below peak model load RSS + page cache) silently stalls mmap/page-cache reads and doubles cold-start latency. Always keep `MemoryHigh=infinity` and bound only with hard `MemoryMax=12G`.
- **Tmpfs `/tmp` exhaustion:** Triton and TorchInductor compile artifacts overflow small `/tmp` tmpfs mounts (`ENOSPC` / `Disk quota exceeded`) unless `TMPDIR`, `TORCHINDUCTOR_CACHE_DIR`, and `TRITON_CACHE_DIR` point to persistent XDG storage.
- **ROCm-first tuning & hardware assumptions:** Tested on Linux with an AMD Radeon RX 7800 XT (`gfx1101`, 16 GB VRAM), ROCm 7.2, and PyTorch 2.14.1+rocm7.2. The admission guard relies on `/proc/meminfo` and `/sys/class/drm` sysfs counters.
- **WER is not MOS:** Whisper WER checks lexical intelligibility only; it does not replace human listening for prosody, naturalness, or emotional pacing. Also note `<prosody rate="...">` applies only in `tts-render` file mode (via `ffmpeg` `atempo`), not live PCM streaming.

## Further reading

- Primary repository: [lennertvhoy/rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts)
- SpeechML specification: [rocm-gpu-tts `docs/speechml.md`](https://github.com/lennertvhoy/rocm-gpu-tts/blob/main/docs/speechml.md)
- GPU workload yield & X3D coexistence: [Gaming Coexistence & X3D](../linux/gaming-coexistence-and-x3d.md)
- Routing local vs. cloud models: [Local AI vs. Frontier Cloud Routing](local-vs-cloud-routing.md)
- Full workstation measurements: [Benchmarks & Creative Engineering Experiments](benchmarks-and-experiments.md)
