---
title: Why does my game stutter on Linux?
description: Measure delays when other programs write to disk and learn how to pause background tasks while you play.
---

# Why does my game stutter on Linux? { #gaming-coexistence-linux-cgroup-isolation }

If your game stutters while another program writes to disk, should you slow down those writes? On the Btrfs filesystem, a slower writer can hold a lock longer, making other programs wait to save. Linux lets you pause background tasks together in a control group (cgroup).

Compare the **median** (the middle wait time) and the **longest wait** for the same small save. On this system, the median rose from **110–136 ms** without a limit to **5.9–10.2 seconds** with one. Even without the limit, one save took 17.7 seconds.

!!! note "Test Environment"
    Measurements below were collected on Arch Linux with an NVMe Btrfs root, a **dual-CCD** (two Core Complex Dies on one CPU package) AMD Ryzen 7900X3D (CCD0 3D V-Cache cores `0-5,12-17`; CCD1 frequency cores `6-11,18-23`), an AMD Radeon RX 7800 XT, and Hyprland (a Wayland tiling window manager). The cgroup, `io.max`, and `systemd-oomd` mechanisms apply to any modern Linux systemd desktop.

## Problem

A Linux workstation running background builds, containers, and desktop pollers fights latency-sensitive full-screen apps across four distinct paths:

1. **Btrfs write stalls.** With `io.max`, a throttled writer can hold a lock that a foreground save needs. This can explain long waits while the drive looks idle. The timing alone cannot establish a deadlock.
2. **Unexpected `systemd-oomd` kills:** On desktops using **zram** (compressed in-RAM swap), `systemd-oomd`'s default `SwapUsedLimit=80%` fires during long sessions and ignores `oom_score_adj` (the kernel out-of-memory kill priority score) and `ManagedOOMPreference` inside user-owned cgroups under `app.slice`.
3. **Unthrottled shell pollers inside `session.slice`:** Putting CPU quotas on `app.slice` and `background.slice` misses widgets launched by your window manager inside `session.slice/wayland-wm@*.service`. One heavy bar script scanning large local databases can saturate threads and NVMe reads mid-match.
4. **Cross-CCD thread migration on asymmetric multi-CCD CPUs:** On asymmetric X3D chips where only one CCD carries 3D V-Cache, unpinned game threads drift onto the non-cache CCD alongside background builds.

## What actually works

Separate interactive latency from background throughput using `systemd` slice placement, CPU affinity, and freeze-based yielding (`cgroup.freeze`), never disk bandwidth caps (`io.max`).

```mermaid
flowchart TB
    subgraph Cgroups["Systemd Slice Isolation"]
        GameSlice["game.slice (MemoryLow=4G)<br/>Excluded from app.slice oomd monitoring"] --> FG["Foreground / V-Cache Cores"]
        SessionWM["session.slice -> Compositor & Xwayland<br/>(Uncapped, unthrottled)"] --> FG
        SessionKids["session.slice -> Bar widgets & scripts<br/>(Pinned off foreground cores)"] --> BG["Background Cores"]
        BgSlices["system.slice / app.slice / background.slice<br/>(AllowedCPUs + CPUQuota + cgroup.freeze)"] --> BG
    end
```

### Why `io.max` fails on Btrfs (and what replaces it)

Measured on an NVMe Btrfs root running identical background container writes alongside an uncapped 4 KiB synchronous write probe:

| Background disk policy | Uncapped 4 KiB save (median) | Worst-case stall | Observed disk `%util` |
|---|---|---|---|
| No background load | 9 ms | 11–41 ms | 5% |
| Capped via `io.max` (`40M`) | 5,900–10,200 ms | 9,400–10,200 ms | 5–39% (blocked on Btrfs locks) |
| Uncapped background I/O | 110–136 ms | 9.9–17.7 s (once per commit) | 93–99% |

Repeat the same synchronous write with the same data and background task. Change one setting at a time. Compare median and maximum wait with the idle baseline. Low disk use alone cannot tell you whether the foreground task is waiting for a lock.

### Structural `systemd-oomd` protection via `game.slice`

Check `oomctl` for monitored ancestors. A sibling of `app.slice` escapes monitoring scoped to that slice, but a monitored parent may still cover both. The 95% swap setting below was a local choice.

### Isolating `session.slice` without throttling the compositor

Never put a `CPUQuota` on `wayland-wm@*.service`. Instead, pin child scripts inside the compositor's cgroup (everything except the compositor and `Xwayland`) to background cores so child processes inherit background affinity automatically.

## Config and commands

### 1. Delegate `cpuset`, `io`, and `memory` to the user manager

Create `/etc/systemd/system/user@<uid>.service.d/60-delegation.conf`:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Apply cleanly without killing your graphical session (never run `systemctl restart user@<uid>.service` inside Wayland):

```bash
sudo systemctl daemon-reload
systemctl --user daemon-reexec
```

### 2. Configure `systemd-oomd` and `game.slice`

Raise the zram swap backstop in `/etc/systemd/oomd.conf.d/30-swap-backstop.conf`:

```ini
[OOM]
SwapUsedLimit=95%
```

Create `~/.config/systemd/user/game.slice.d/50-game-protect.conf` (do not set `ManagedOOMSwap=continue`; exemption comes from placement outside `app.slice`):

```ini
[Slice]
MemoryLow=4G
```

Set `MemoryLow=8G` on the ancestor units so kernel memory protection propagates down to `game.slice` (for example, via `sudo systemctl edit user.slice`, `user-<uid>.slice`, and `user@<uid>.service`, adding `[Slice]` or `[Service]` with `MemoryLow=8G`).

Then paste this line into **Steam -> Game Properties -> General -> Launch Options** (where Steam replaces `%command%` with the game executable; do not paste `%command%` directly into bash):

```text
systemd-run --user --scope --slice=game.slice %command%
```

To pin background user slices off your foreground cores, add `AllowedCPUs=<background-cores>` under `[Slice]` in `~/.config/systemd/user/background.slice.d/50-cpus.conf` (and similarly for `app.slice` if needed).

Confirm active `oomd` settings and verify zero `io.max` caps remain:

```bash
oomctl
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'
cat /proc/pressure/io
```

If `/proc/pressure/io` (Linux PSI, Pressure Stall Information) shows `full avg10 > 5` (10-second average percentage of time all runnable tasks were stalled on I/O) while `iostat -x 1 3` shows low `%util`, check for a stray `io.max` cap immediately.

### 3. Freeze heavy background jobs while a game runs (`cgroup.freeze`)

Only pause an independent job that can safely wait while holding its resources. Use a unique unit such as `demo-build.service` and a short process name. If the monitor is killed without cleanup, run `systemctl --user thaw demo-build.service` with your actual unit, then check `systemctl --user show demo-build.service -p FreezerState` for `running`.

```bash
#!/usr/bin/env bash
# Usage: yield-on-play <unit-name> <foreground-proc-name> -- <command...>
set -u
unit="$1"; fg_proc="$2"; shift 2
[ "${1:-}" = "--" ] && shift

systemd-run --user --quiet --collect --unit="$unit" \
  -p Nice=19 -p CPUSchedulingPolicy=idle -p IOSchedulingClass=idle \
  --working-directory="$PWD" "$@" || exit 1

frozen=0
cleanup() {
  if (( frozen )); then
    systemctl --user thaw "$unit" || {
      echo "Check manually: systemctl --user thaw $unit" >&2
      exit 1
    }
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP
while systemctl --user is-active -q "$unit"; do
  if pgrep -x -- "$fg_proc" >/dev/null; then
    if (( ! frozen )); then
      frozen=1
      systemctl --user freeze "$unit" || exit 1
    fi
  else
    [[ $? == 1 ]] || exit 1
    if (( frozen )); then
      systemctl --user thaw "$unit" || exit 1
      frozen=0
    fi
  fi
  sleep 2 || exit 1
done
```

### 4. Per-AppID AMD GPU undervolt safety (optional)

An undervolt stable across dozens of hours in one title (`-60 mV`) can trigger `ring gfx_0.0.0 timeout` and unrecoverable VRAM (GPU video memory) resets in heavier **`vkd3d-proton`** (Proton's Direct3D 12 to Vulkan translation layer) games. Apply voltage offsets only for verified **Steam AppIDs** (numeric Steam game IDs) and reset to stock (`0 mV`) at boot and exit:

```bash
# Check across all boots for GPU resets (journalctl -k only checks the current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Failure modes and honest limits

- The uncapped workload still stalled for up to 17.7 seconds.
- The kernel can still terminate processes if memory runs out.
- **Zram heap paging in background JVMs/apps:** Lazy heaps (`-Xms512m -Xmx8196m`) page into zram and trigger major page faults when touched; check `/proc/<pid>/stat` field 12 (`majflt`, major page faults requiring swap or disk reads) and pin `-Xms` equal to `-Xmx` where RAM allows.
- **Focus-stealing hangs under Hyprland:** Default `misc.focus_on_activate = true` can let background windows fight fullscreen Proton titles for focus; set `focus_on_activate = false` in your Hyprland config.

### Asymmetric X3D CPU pinning (hardware-specific note)

On dual-CCD X3D CPUs (such as the Ryzen 7900X3D in the test environment), putting the AMD 3D V-Cache driver in `cache` mode (`echo cache | sudo tee /sys/bus/platform/drivers/amd_x3d_vcache/AMDI0101:00/amd_x3d_mode`, verify the exact device path on your board) and pinning games to CCD0 (`0-5,12-17`) plus optionally three frequency cores (`7-9,19-21`) for heavily threaded engines (via `AllowedCPUs=` in a slice drop-in or `taskset -c 0-5,12-17,7-9,19-21`) dropped queue wait on a 40-thread game workload from ~10% to ~1–2% while keeping `system.slice`, `app.slice`, and `background.slice` on the remaining cores (`6,10,11,18,22,23`).

## Further reading

- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md): VRAM admission guards and yielding local AI services.
- [Backups & Disk Survival](backups-and-disk-survival.md): Btrfs subvolume layout so game installs and shader caches stay out of Snapper snapshots.
- [Headless Hyprland Desktop for GUI Agents](../safety/headless-agent-desktop.md): keeping GUI agents off your physical desktop.
