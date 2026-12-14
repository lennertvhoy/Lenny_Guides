---
title: Gaming Coexistence & Linux cgroup Isolation
description: Prevent Btrfs io.max priority-inversion deadlocks, systemd-oomd kills, and background CPU contention on a Linux workstation running builds, containers, and latency-sensitive games.
---

# Gaming Coexistence & Linux cgroup Isolation

Keeping interactive frame times flat on a Linux workstation that also runs containers, databases, builds, and local AI services, using `systemd` cgroup placement and `cgroup.freeze` yielding without triggering Btrfs `io.max` deadlocks or `systemd-oomd` kills.

!!! note "Test Environment"
    Measurements below were collected on Arch Linux with an NVMe Btrfs root, a **dual-CCD** (two Core Complex Dies on one CPU package) AMD Ryzen 7900X3D (CCD0 3D V-Cache cores `0-5,12-17`; CCD1 frequency cores `6-11,18-23`), an AMD Radeon RX 7800 XT, and Hyprland (a Wayland tiling window manager). The cgroup, `io.max`, and `systemd-oomd` mechanisms apply to any modern Linux systemd desktop.

## Problem

A Linux workstation running background builds, containers, and desktop pollers fights latency-sensitive full-screen apps across four distinct paths:

1. **Btrfs priority-inversion deadlocks caused by `io.max`:** Throttling background units with `IOReadBandwidthMax` / `IOWriteBandwidthMax` (`io.max`) triggers multi-second full-system freezes on Btrfs. A throttled writer still holds shared Btrfs transaction/commit locks and locked pages, forcing uncapped foreground programs (including games and `systemd-journald`) to queue behind it while `iostat` shows the NVMe drive mostly idle.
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

Never set `IOReadBandwidthMax` or `IOWriteBandwidthMax` on Btrfs to "protect" foreground apps. Instead, constrain CPU (`CPUQuota` + `AllowedCPUs`) and **freeze** heavy background jobs (builds, test suites, scrubs, local indexing) with `systemctl --user freeze` (`cgroup.freeze`) while a full-screen game is active, thawing them cleanly afterward.

### Structural `systemd-oomd` protection via `game.slice`

`systemd-oomd` only kills cgroups beneath a slice carrying `ManagedOOMSwap=kill` or `ManagedOOMMemoryPressure=kill` (on systemd desktops, `app.slice`). Launching games in a sibling `game.slice` removes them from `oomd`'s candidate tree completely while keeping `SwapUsedLimit=95%` as a genuine runaway-process backstop for `app.slice`.

### Isolating `session.slice` without throttling the compositor

Never put a `CPUQuota` on `wayland-wm@*.service`. Instead, pin child scripts inside the compositor's cgroup (everything except the compositor and `Xwayland`) to background cores so child processes inherit background affinity automatically.

### Asymmetric X3D CPU pinning (hardware-specific note)

On dual-CCD X3D CPUs (such as the Ryzen 7900X3D in the test environment), putting the AMD 3D V-Cache driver in `cache` mode (`echo cache | sudo tee /sys/bus/platform/drivers/amd_x3d_vcache/AMDI0101:00/amd_x3d_mode`, verify the exact device path on your board) and pinning games to CCD0 (`0-5,12-17`) plus optionally three frequency cores (`7-9,19-21`) for heavily threaded engines (via `AllowedCPUs=` in a slice drop-in or `taskset -c 0-5,12-17,7-9,19-21`) dropped queue wait on a 40-thread game workload from ~10% to ~1–2% while keeping `system.slice`, `app.slice`, and `background.slice` on the remaining cores (`6,10,11,18,22,23`).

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
systemd-run --user --scope --slice=game.slice -p KillMode=none %command%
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

Wrap builds, test suites, and scrubs in a small `systemd-run` helper that freezes the transient unit while your target foreground process is running and thaws it automatically on exit:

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
while systemctl --user is-active -q "$unit"; do
  if pgrep -x "$fg_proc" >/dev/null; then
    [ "$frozen" -eq 0 ] && systemctl --user freeze "$unit" && frozen=1
  elif [ "$frozen" -eq 1 ]; then
    systemctl --user thaw "$unit" && frozen=0
  fi
  sleep 2
done
```

### 4. Per-AppID AMD GPU undervolt safety (optional)

An undervolt stable across dozens of hours in one title (`-60 mV`) can trigger `ring gfx_0.0.0 timeout` and unrecoverable VRAM (GPU video memory) resets in heavier **`vkd3d-proton`** (Proton's Direct3D 12 to Vulkan translation layer) games. Apply voltage offsets only for verified **Steam AppIDs** (numeric Steam game IDs) and reset to stock (`0 mV`) at boot and exit:

```bash
# Check across all boots for GPU resets (journalctl -k only checks the current boot)
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Failure modes and honest limits

- **Unthrottled Btrfs commits can still spike once:** Removing `io.max` stops multi-second lock deadlocks, but heavy snapshot creation or container extraction still causes a brief commit pause unless frozen with `cgroup.freeze`.
- **Kernel OOM vs. `systemd-oomd`:** `game.slice` protects against `systemd-oomd`, not the kernel OOM killer. Pair it with `oom_score_adj = -300` on the game process tree if running heavy memory workloads concurrently.
- **Zram heap paging in background JVMs/apps:** Lazy heaps (`-Xms512m -Xmx8196m`) page into zram and trigger major page faults when touched; check `/proc/<pid>/stat` field 12 (`majflt`, major page faults requiring swap or disk reads) and pin `-Xms` equal to `-Xmx` where RAM allows.
- **Focus-stealing hangs under Hyprland:** Default `misc.focus_on_activate = true` can let background windows fight fullscreen Proton titles for focus; set `focus_on_activate = false` in your Hyprland config.

## Further reading

- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md): VRAM admission guards and yielding local AI services.
- [Backups & Disk Survival](backups-and-disk-survival.md): Btrfs subvolume layout so game installs and shader caches stay out of Snapper snapshots.
- [Headless Hyprland Desktop for GUI Agents](../safety/headless-agent-desktop.md): keeping GUI agents off your physical desktop.
