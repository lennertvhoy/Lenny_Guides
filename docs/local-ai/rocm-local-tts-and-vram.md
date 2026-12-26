---
title: Local Neural TTS on AMD ROCm (Zero Idle VRAM)
description: Socket-activated local neural text-to-speech on Linux using systemd socket activation, /sys/class/drm VRAM admission guards, and VoxCPM2 KV-cache tuning.
---

# Local Neural TTS on AMD ROCm (Zero Idle VRAM)

Planning a Linux speech demo? Allow **36–62 seconds** for the first load after the model unloads. The **0.12–0.17 seconds** measured here were for interrupting a batch with the model already loaded. A client launch of about 20 ms measures neither. Only after unloading does the daemon release its graphics memory.

!!! note "Test Environment"
    All timings and benchmarks below were measured with [`lennertvhoy/rocm-gpu-tts`](https://github.com/lennertvhoy/rocm-gpu-tts) on Arch Linux with an AMD Radeon RX 7800 XT (`gfx1101`, 16 GiB VRAM), ROCm 7.2 (AMD's GPU compute stack), PyTorch 2.14.1+rocm7.2, and OpenBMB VoxCPM2 (2B parameters, `bf16`).

## Problem

Running neural TTS locally on a daily-driver workstation usually fails in one of two ways:

1. **Cold CLI imports on every call:** Importing PyTorch and loading a 2B-parameter model on every `say` call takes tens of seconds before a single word plays.
2. **Always-on VRAM squatting:** Leaving the TTS server loaded permanently pins ~8.2 to 10 GiB of GPU VRAM and ~3.6 GiB of RAM while idle, blocking games, local LLMs, or GPU compute jobs.

At default settings on ROCm, VoxCPM2 also runs near real time (**RTF**, Real-Time Factor = synthesis time divided by audio length, around `0.96–1.03`, where `< 1.0` means faster than real time) because its static 8192-position KV cache forces an fp32 batched matrix multiply over the full buffer every step. Without cache relocation and cgroup tuning, cold starts also hit `/tmp` out-of-space errors on small `tmpfs` mounts and double in load time under tight `MemoryHigh` limits.

## What actually works

Split the stack into a zero-import ~20 ms stdlib client (`say`, `gpu-tts`, `tts-render`) and a `systemd` socket-activated daemon (`rocm-gpu-tts.socket` -> `rocm-gpu-tts.service`) that loads the model on first request and exits after 20 minutes of inactivity.

```mermaid
flowchart LR
    CLI["say / gpu-tts / tts-render (~20 ms stdlib)"] -->|"Unix socket ($XDG_RUNTIME_DIR/rocm-gpu-tts.sock)"| GUARD["Admission Guard (/proc/meminfo, /sys/class/drm VRAM, busy hook)"]
    GUARD -->|"Allowed"| DAEMON["VoxCPM2 Daemon (bf16, kv_cache=1024)"]
    DAEMON -->|"Live s16le PCM (16-bit audio stream; pre-empts batch ~0.15 s)"| PLAY["paplay / pw-cat / ffplay"]
    DAEMON -->|"Batch 48 kHz WAV"| FFMPEG["ffmpeg loudnorm (EBU R128 loudness) + chapter metadata"]
    CLI -.->|"Fallback 1 (optional, online)"| EDGE["Edge Neural TTS"]
    CLI -.->|"Fallback 2 (optional, offline CPU)"| PIPER["Piper CPU TTS"]
```

Four design choices keep this reliable on a shared desktop GPU:

1. **Zero-idle socket activation + `/sys/class/drm` VRAM guard:** While idle, only the lightweight `systemd` socket listens (`0.0 GiB` VRAM, `0 MB` RAM). Before starting or serving GPU synthesis, the admission guard checks for a manual hold file (`gpu-tts hold`), runs an optional `busy_command` hook (for yielding to games or local LLMs), reads `/proc/meminfo` (`MemAvailable >= 3.0 GiB`), and checks `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (`>= 10.0 GiB` free VRAM). When blocked, the client falls back cleanly along `gpu -> edge -> piper`.
2. **Resize VoxCPM2's static KV cache from `8192` to `1024`:** Setting `kv_cache = 1024` alongside `MIOPEN_FIND_MODE=FAST` and `TORCH_ROCM_AOTRITON_ENABLE_EXPERIMENTAL=1` drops RTF from `~1.0` to **`0.38–0.42`** (~2.6× faster) while still supporting ~60-second chunks.
3. **Interactive pre-emption:** While `tts-render` renders a long batch document (mixing live `s16le PCM` — signed 16-bit little-endian uncompressed audio — with batch `ffmpeg loudnorm`, EBU R128 loudness normalization), live `say` requests pre-empt at chunk boundaries with **TTFA** (time-to-first-audio) of **`0.12–0.17 s`**, and the batch job resumes cleanly afterward.
4. **Pure-Python text normalization:** Markdown cleanup, Dutch/English number and currency expansion, an **SSML** (Speech Synthesis Markup Language) subset (`<speak>`, `<break>`, `<sub>`, `<say-as>`, `<lang>`, `<prosody>`), plain-text shorthands (`[pause 800ms]`, `[chapter Title]`), and a hot-reloaded `lexicon.tsv` (tab-separated pronunciation dictionary) run before text hits the model.

### VRAM Budget States (16 GiB Test GPU)

| Daemon state | VRAM used (`mem_info_vram_used`) | System RAM (RSS) | Notes |
|---|---:|---:|---|
| Idle (`rocm-gpu-tts.socket` listening only) | **0.0 GiB** | **0 MB** | Exits cleanly after 20 min idle; zero contention |
| Admission guard floor (`min_free_vram_gib`) | requires `>= 10.0 GiB` free | requires `>= 3.0 GiB` avail | Checked via `/sys/class/drm` and `/proc/meminfo` |
| Loaded VoxCPM2 (`bf16`, `kv_cache=1024`) | **~8.2 GiB** | **~3.6 GiB** | `MemoryHigh=infinity`, hard `MemoryMax=12G` |
| Active synthesis peak (`6` steps, 48 kHz WAV) | **~9.4–10.0 GiB** | **~4.1 GiB** | Live `say` pre-empts batch jobs in `0.12–0.17 s` TTFA |

### Whisper WER Benchmark Summary

Intelligibility was checked reproducibly by synthesizing fixed Dutch/English corpora, transcribing with Whisper `large-v3-turbo`, normalizing numbers and domain respellings, and computing Word Error Rate (WER):

| Corpus and Engine | Dutch WER | English WER | RTF |
|---|---|---|---|
| 16-sentence set (10 NL, 6 EN): Edge Neural (`Arnaud` / `Andrew`) | 7.6% | 1.2% | 0.39 (incl. network) |
| 16-sentence set: Chatterbox multilingual (0.5B) | 12.8% | 0.9% | 1.11 |
| 16-sentence set: VoxCPM2 (default `8192` KV cache) | 10.4% | 0.0% | 0.96 |
| 64-sentence set (40 NL, 24 EN): Edge Neural (`Arnaud` / `Andrew`) | 9.0% | 1.7% | n/a |
| 64-sentence set: **VoxCPM2 (`kv_cache=1024`, ref + continuation)** | **8.6%** | **1.2%** | **0.38–0.42** |

(*`ref + continuation`* feeds a short reference voice clip plus its matching transcript prefix so long batches keep one consistent voice and pacing.)

Local VoxCPM2 matches cloud Edge neural voices on Dutch and English intelligibility with zero API calls.

## Config and commands

For the tested ROCm 7.2 setup use Python 3.11+, `ffmpeg` and `paplay`. Install online first. Put a short recording you have permission to use in the clone as `english-clip.wav`. Keep the virtual environment active. See the [project setup](https://github.com/lennertvhoy/rocm-gpu-tts) for other graphics drivers.

```bash
git clone https://github.com/lennertvhoy/rocm-gpu-tts.git
cd rocm-gpu-tts
base="$HOME/.local/share/rocm-gpu-tts"
mkdir -p "$base" ~/.config/systemd/user ~/.config/rocm-gpu-tts
python3 -m venv "$base/venv"
source "$base/venv/bin/activate"
python -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/rocm7.2
python -m pip install -e ".[daemon]"
HF_HOME="$base/hf" HF_HUB_OFFLINE=0 python -c \
  "from voxcpm import VoxCPM; VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False)"
# Place english-clip.wav here before continuing.
gpu-tts voice-add en-male english-clip.wav --lang en
cp systemd/rocm-gpu-tts.{socket,service} ~/.config/systemd/user/
```

Then install or inspect the `systemd` user units so the socket listens immediately while Python stays unloaded until first use:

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

Daemon, guard, and fallback config (`~/.config/rocm-gpu-tts/config.toml`):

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

The default tries Edge online before Piper. Text may leave the machine while the graphics processor warms up. For offline playback replace the existing `order` line under `[client]` with the following line. Install `piper-say` and a local voice first. Avoid explicit Edge overrides. For a strict local graphics test, use `--engine gpu` and expect `none` if unavailable.

```toml
order = ["gpu", "piper"]
```

Enable the socket and control the lifecycle:

```bash
systemctl --user daemon-reload
systemctl --user enable --now rocm-gpu-tts.socket

gpu-tts guard
gpu-tts warm
gpu-tts speak --engine gpu --lang en --voice en-male --no-play "Local test."
./bin/say "Build finished. All checks passed."
gpu-tts status          # daemon state, DRM VRAM usage, active voices
gpu-tts stop            # immediate unload (frees ~8.2 GiB VRAM)
gpu-tts hold "gaming"   # block GPU daemon and route to fallback chain
gpu-tts release

printf "%s\n" "Workshop notes." > script.txt
tts-render script.txt -o talk.mp3 --title "Workshop Notes"
```

### GPU Discovery & Admission Guard Check { #discovery }

When speech synthesis falls back to CPU/cloud or the GPU stays at `0%` utilization, inspect ROCm device visibility and `/sys/class/drm` VRAM headroom before debugging PyTorch:

<!-- check-procedure -->
- **Check:** Run `rocminfo | grep -E 'Name:|Marketing Name:|Device Type:'` and inspect `/sys/class/drm/card*/device/mem_info_vram_{total,used}` (or `gpu-tts status`) to verify your user sees the GPU (`render`/`video` groups) and meets the free-VRAM floor.
- **Expected:** `rocminfo` lists your discrete GPU alongside CPU agents, and free VRAM sits above `min_free_vram_gib` with no active hold file.
- **If different:** If `rocminfo` prints only CPU agents or permission errors, check `/dev/kfd` and `/dev/dri/renderD*` group membership (`id -nG`). If `rocminfo` sees the GPU but synthesis stays off-GPU, check for an active `gpu-tts hold`, a failing `busy_command`, or another process occupying VRAM.

## Failure modes and honest limits

- **Cold-start latency:** First activation after idle unload takes `36–62 s` while weights load and MIOpen initializes. Let the client fall back to `edge`/`piper` during warm-up or run `gpu-tts warm` before a live demo.
- **Cgroup `MemoryHigh` throttling:** Setting `MemoryHigh` below peak model-load RSS stalls page-cache reads and doubles load time. Keep `MemoryHigh=infinity` and cap only with hard `MemoryMax=12G`.
- **Tmpfs `/tmp` exhaustion:** Triton and TorchInductor compile caches overflow small `/tmp` mounts unless `TMPDIR`, `TORCHINDUCTOR_CACHE_DIR`, and `TRITON_CACHE_DIR` point to persistent disk storage.
- **WER is not naturalness:** Whisper WER checks word accuracy only; listen to samples yourself for pacing and tone.

## Further reading

- [lennertvhoy/rocm-gpu-tts](https://github.com/lennertvhoy/rocm-gpu-tts) (source code, SpeechML lightweight speech-markup docs, and unit tests)
- [Gaming Coexistence & cgroup Isolation](../linux/gaming-coexistence-and-x3d.md)
- [Local vs. Cloud Routing](local-vs-cloud-routing.md)
