# Proton, Wine & Inno Setup Survival Guide

Diagnosing and fixing the highest-cost Wine, Proton, and Windows installer traps on Linux: hidden `PROTON_LOG` `fsnotify` stalls, `ntsync` deadlocks at `0.0%`, FitGirl `Unarc.dll -11` memory limits, RUNE file-count checks, and hypervisor-gated titles.

## Problem

When a Proton game suddenly drops from 145 FPS to 50 FPS or a Windows installer freezes indefinitely under Wine, standard CPU/GPU profiling sends you looking in the wrong place:

- **Hidden Wine debug tracing saturates `fsnotify`.** Setting `PROTON_LOG=1` or `WINEDEBUG=+...` inside `<Proton>/user_settings.py` overrides per-account Steam launch options across every Steam account. On games with anti-debug invalid-syscall loops (`rax=0xffffffff`, hundreds of thousands of `SIGSYS` traps per second), Wine writes ~200,000 log lines/s (~15 MB/s) from the game's main thread into `~/steam-<appid>.log`, waking every file watcher in your home directory and cutting frame rate by over 60%.
- **Inno Setup freezes at `0.0%` under `ntsync`.** The installer opens cleanly, starts unpacking the first file, and sits at `0.0%` forever while `write_bytes` stays at `0`. Changing `vm.unprivileged_userfaultfd` does nothing because every thread is sleeping inside `ntsync_schedule`.
- **32-bit ISDone codecs run out of address space.** FitGirl repacks fail around 10–29% with `Unarc.dll returned an error code: -11 / archive data corrupted` even when checksums are completely valid.
- **RUNE updaters reject valid files; hypervisor cracks never boot.** Updaters fail despite every checked file passing hash verification, or a game with `DenuvOwO.ini` + `SimpleSvm.sys` / `hyperkd.sys` aborts immediately under Wine.

## What actually works

Check the cheapest root cause first before touching kernels, sysctls, or Proton builds:

| Symptom | Actual root cause | Immediate fix |
|---|---|---|
| Sudden >50% FPS drop, `GameThread` 97% CPU (73% kernel `fsnotify`/`vfs_write`) | `PROTON_LOG=1` or `WINEDEBUG=+...` active in `user_settings.py` or launch options | Remove from `user_settings.py`; force `PROTON_LOG=0 WINEDEBUG=-all` |
| `FileNotFoundError: .../pfx/pfx.lock` on launch | `STEAM_COMPAT_DATA_PATH` points to a nonexistent directory | Run `mkdir -p "$STEAM_COMPAT_DATA_PATH"` before invoking Proton |
| Inno Setup stuck at `0.0%`, `write_bytes = 0`, threads in `ntsync_schedule` | `ntsync` deadlock in installer threads | Run installer with `PROTON_NO_NTSYNC=1` |
| FitGirl `Unarc.dll error -11 / archive data corrupted` | 32-bit ISDone/srep/lollypop OOM on large decompression blocks | Tick **"Limit installer to 2 GB of RAM usage"** in the wizard |
| RUNE updater fails after printing `Hash sum is valid` for all listed files | Missing optional files from pristine release or modified `steam_api64.dll` | Restore `steam_api64.rne` → `steam_api64.dll`; install missing packs |
| Exit code 55 or `unimplemented function ntoskrnl.exe.MmAllocateContiguousNodeMemory` | Hypervisor-based crack (`DenuvOwO.ini`, `SimpleSvm.sys`, `hyperkd.sys`) | Fast-fail and abort; requires a real Windows kernel hypervisor |

### Why each fix works

- **Killing `PROTON_LOG` at the source:** Checking `/proc/<pid>/environ` directly proves what the game inherited—never trust the Steam UI alone if you use multiple Steam accounts or edited `user_settings.py` during an earlier debug session.
- **Disabling `ntsync` only for installers:** Kernel `/dev/ntsync` cuts synchronization overhead in games, but Inno Setup's `setup.tmp` worker threads can deadlock in `ntsync_schedule`. Setting `PROTON_NO_NTSYNC=1` reverts that single invocation to wineserver/esync/fsync without unloading the kernel module for the rest of your library.
- **Taming 32-bit ISDone buffers:** Ticking the 2 GB RAM cap inside FitGirl's wizard reconfigures `CLS.ini` limits for `srep` and `lollypop` so the 32-bit decompressor does not exhaust virtual address space. Combining this with `WINEDLLOVERRIDES="xalia=d"` eliminates noisy accessibility-bridge crashes when running headless under `Xvfb`.

## Config and commands

### 1. Verify Wine debug tracing is off (10-second check)

Inspect the live game process environment while it is running:

```bash
tr '\0' '\n' < /proc/$(pgrep -x GameThread | head -1)/environ | grep -E '^(PROTON_LOG|WINEDEBUG)='
```

The output must be empty, `PROTON_LOG=0`, or `WINEDEBUG=-all`. Anything containing `+` (such as `WINEDEBUG=+seh`) or `PROTON_LOG=1` writes per-trap logs from the main thread.

Check global Proton defaults in `~/.local/share/Steam/compatibilitytools.d/<Proton>/user_settings.py` and keep only non-logging flags (for example `PROTON_USE_XALIA=0`, which also saves ~1.7 GiB of RAM):

```python
user_settings = {
    "PROTON_USE_XALIA": "0",
}
```

And in Steam launch options (per-account):

```bash
PROTON_LOG=0 WINEDEBUG=-all %command%
```

### 2. Run Inno Setup and FitGirl installers reliably

Prepare the prefix directory, disable `ntsync` and `xalia`, disable Btrfs copy-on-write on the destination folder before extracting tens of gigabytes, and bound visible CPU topology:

```bash
export STEAM_COMPAT_CLIENT_INSTALL_PATH="$HOME/.local/share/Steam"
export STEAM_COMPAT_DATA_PATH="$HOME/Games/prefixes/example-game"
mkdir -p "$STEAM_COMPAT_DATA_PATH"

mkdir -p "$HOME/Games/example-game"
chattr +C "$HOME/Games/example-game"

PROTON_NO_NTSYNC=1 \
WINEDLLOVERRIDES="xalia=d" \
WINE_CPU_TOPOLOGY=8:0,1,2,3,4,5,6,7 \
  "$STEAM_COMPAT_CLIENT_INSTALL_PATH/compatibilitytools.d/<Proton>/proton" \
  run "$HOME/Downloads/setup.exe"
```

When driving an installer headlessly on `Xvfb` (`:98`), use `ffmpeg` for screenshots (`import` and `xwd` return black frames) and `xdotool` for input:

```bash
systemd-run --user --unit=xvfb-install --collect /usr/bin/Xvfb :98 -screen 0 1600x900x24
DISPLAY=:98 PROTON_NO_NTSYNC=1 WINEDLLOVERRIDES="xalia=d" \
  "<Proton>/proton" run "$HOME/Downloads/setup.exe" &

ffmpeg -f x11grab -video_size 1600x900 -i :98 -frames:v 1 /tmp/installer.png
DISPLAY=:98 xdotool mousemove 500 400 click 1
```

In FitGirl wizards, read every screenshot before clicking: tick **"Limit installer to 2 GB of RAM usage"**, watch for the "destination already exists" prompt, and uncheck DirectX/VC++/browser boxes on the final page.

### 3. Verify RUNE updaters and abort hypervisor cracks early

Before running a RUNE updater:

1. Restore the original Steam stub if RUNE backed it up (`mv steam_api64.rne steam_api64.dll`).
2. Inside the updater UI, the install path box opens empty—enter `Z:\path\to\game` explicitly.
3. If every present file prints `Hash sum is valid` yet the updater rejects the directory ("this Update is originally designed for..."), verify total file count against the full release; missing optional voiceover or language `.pak` files cause the count check to fail.

Before investing hours unpacking a large title, inspect the crack/release manifest:

```bash
find "$GAME_DIR" -maxdepth 3 \( -iname 'DenuvOwO.ini' -o -iname 'SimpleSvm.sys' -o -iname 'hyperkd.sys' \)
```

If any of those files exist, stop immediately. `AutoLoadHV=false` exits immediately (e.g., exit code 55) and `AutoLoadHV=true` fails on `unimplemented function ntoskrnl.exe.MmAllocateContiguousNodeMemory`. Neither Proton Experimental, custom Wine syscall hacks, nor `PROTON_AVX` can emulate a Windows kernel hypervisor.

## Failure modes and honest limits

- **Multi-account Steam launch option drift:** Steam stores launch options per account in `userdata/<account_id>/config/localconfig.vdf`. Switching Steam accounts silently drops `PROTON_LOG=0 WINEDEBUG=-all`, exposing you again if `user_settings.py` contains debug keys.
- **Diagnosing game hangs before tuning performance:** If a running game freezes without writing a coredump, read `Saved/Crashes/.../CrashContext.runtime-xml` inside its prefix first. `Hang detected on GameThread: win32u.dll` points to compositor focus stealing (`misc.focus_on_activate = false`), not Proton or GPU instability.
- **Remaining `SIGSYS` overhead on anti-debug titles:** Disabling `PROTON_LOG` eliminates the `fsnotify` disk stall, but games firing 250k–580k invalid syscalls (`rax=0xffffffff`) per second still pay kernel signal-delivery cost per frame unless paired with a direct-upcall patched kernel and `ntdll.so`.
- **`chattr +C` only affects new files:** Setting `chattr +C` (NOCOW) on an already-populated game directory does not convert existing files; apply it to an empty directory before running the installer.

## Further reading

- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md) — isolating games in `game.slice`, CCD pinning, and per-AppID GPU undervolting
- [Wayland Raw Accel & Input](wayland-raw-accel-and-input.md) — raw mouse curves and multi-monitor XWayland cursor guard
- [Backups & Disk Survival](backups-and-disk-survival.md) — separating game installs and shader caches from Btrfs snapshots
