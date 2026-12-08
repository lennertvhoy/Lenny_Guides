# Gaming Coexistence on a Heavy AI/Dev Workstation

Keeping frame times flat on a Ryzen X3D Linux desktop that simultaneously runs containers, databases, local AI services, and desktop bar pollers—without starving background work into deadlocks or letting `systemd-oomd` kill a live match.

## Problem

A Linux workstation running background services (databases, container stacks, build agents, and desktop shell pollers) fights competitive games across four distinct paths:

1. **Cross-CCD thread migration on asymmetric X3D chips.** On dual-CCD Ryzen processors (such as the 7900X3D), only CCD0 carries the 3D V-Cache. Without explicit affinity, game threads drift onto CCD1 alongside background builds and containers, hurting cache locality and adding inter-CCD latency.
2. **Unthrottled shell pollers inside `session.slice`.** Putting CPU quotas on `app.slice` and `background.slice` misses widgets launched by the compositor or desktop bar inside `session.slice/wayland-wm@*.service`. A single bar poller scanning multi-gigabyte agent databases can spawn dozens of child processes across all 24 threads and saturate NVMe reads mid-match.
3. **Btrfs deadlocks caused by `io.max`.** Throttling background units with `IOReadBandwidthMax` / `IOWriteBandwidthMax` (`io.max`) triggers multi-second full-system freezes on Btrfs: a throttled writer still holds shared filesystem log/commit locks and locked pages, forcing uncapped programs (including the game and `systemd-journald`) to queue behind it while `iostat` shows the NVMe drive mostly idle.
4. **Unexpected OOM kills and unstable global undervolts.** On zram-heavy systems, `systemd-oomd`'s default `SwapUsedLimit=80%` fires during normal long gaming sessions (ignoring `oom_score_adj` and `ManagedOOMPreference` on user cgroups), and a GPU undervolt stable in one title can cause `ring gfx_0.0.0 timeout` VRAM-loss crashes in heavier `vkd3d-proton` games.

## What actually works

Separate interactive latency from background throughput using cgroup placement, CPU/memory controls, and freeze-based yielding (`game-yield`)—never disk bandwidth throttling:

```mermaid
flowchart TB
    subgraph CPU["CPU Topology (e.g., Ryzen 7900X3D)"]
        CCD0["CCD0 (3D V-Cache: cores 0-5, 12-17)\n+ optional top prefcore 7-9, 19-21"]
        CCD1["CCD1 (Remaining cores: 6, 10, 11, 18, 22, 23)"]
    end

    subgraph Cgroups["Systemd Slice Isolation"]
        GameSlice["game.slice (MemoryLow=4G)\nExcluded from app.slice oomd monitoring"] --> CCD0
        SessionWM["session.slice -> Compositor & Xwayland\n(Uncapped, unthrottled)"] --> CCD0
        SessionKids["session.slice -> Bar widgets & scripts\n(Pinned off game cores)"] --> CCD1
        BgSlices["system.slice / app.slice / background.slice\n(AllowedCPUs + CPUQuota + cgroup.freeze via game-yield)"] --> CCD1
    end
```

### Why each piece holds up

- **Asymmetric X3D pinning (`cache` mode + `AllowedCPUs`):** Put the AMD 3D V-Cache driver in `cache` mode so `amd_pstate` ranks CCD0 cores highest. Pin the game to CCD0 (`0-5,12-17`), optionally including the top three cores of CCD1 (`7-9,19-21`) if a heavily threaded engine saturates 6 cores/12 threads (on a 40-thread game workload, adding three frequency-CCD cores dropped thread queue wait from ~10% to ~1–2% while keeping the main render/game thread on CCD0). Pin `system.slice`, `app.slice`, `background.slice`, and non-compositor children of `session.slice` to the remaining cores (`6,10,11,18,22,23`).
- **Isolating `session.slice` without throttling Hyprland:** Never put a `CPUQuota` on `wayland-wm@*.service`. Instead, iterate child PIDs inside the compositor's cgroup and pin everything *except* `Hyprland`, `Xwayland`, and `start-hyprland` to background cores. Children inherit CPU affinity automatically, stopping bar-triggered collector bursts from landing on game cores. Replace heavy full-history bar refreshes with lightweight limit-only probes during active play.
- **Why `io.max` fails on Btrfs—and what replaces it:** Measured on a production NVMe Btrfs root with identical background container disk writes alongside an uncapped 4 KiB write probe:

| Background disk policy | Uncapped 4 KiB save (median) | Worst-case stall | Observed disk `%util` |
|---|---|---|---|
| No background load | 9 ms | 11–41 ms | 5% |
| Capped via `io.max` (`40M`) | 5,900–10,200 ms | 9,400–10,200 ms | 5–39% (blocked on locks) |
| Uncapped background I/O | 110–136 ms | 9.9–17.7 s (once per commit) | 93–99% |

  Never set `IOReadBandwidthMax` or `IOWriteBandwidthMax` during gaming. Instead, throttle CPU (`CPUQuota` + `AllowedCPUs`) and **freeze** heavy workers, builds, test suites, and idle local LLM servers with `cgroup.freeze` (`systemctl --user freeze`) via a `game-yield` wrapper while a match is active. Detection can gate on GPU `power1_average` (for example, rolling median `>= 120 W` for active play, thawing after 20 minutes below threshold) so idle lobby time does not hold background timers forever.
- **Structural `systemd-oomd` protection via `game.slice`:** `systemd-oomd` only monitors cgroups beneath a slice carrying `ManagedOOMSwap=kill` or `ManagedOOMMemoryPressure=kill` (on Arch/systemd desktops, only `app.slice` sets this). Launching games from Sunshine or Steam directly under `app.slice` leaves the game—and even Sunshine itself—exposed to the blunt swap rule, which ignores `oom_score_adj` and `ManagedOOMPreference=avoid` in user-owned cgroups. Placing games in a sibling `game.slice` removes them from `oomd`'s candidate tree completely while keeping `SwapUsedLimit=95%` as a genuine crash backstop for `app.slice` on zram systems.
- **Per-AppID GPU undervolting:** An undervolt offset proven stable across 39 hours in one game (`-60 mV`) can trigger `ring gfx_0.0.0 timeout`, `Illegal opcode in command stream`, and unrecoverable `MODE1` VRAM-loss resets (killing the Wayland compositor) in a heavier `vkd3d-proton` title. Apply offsets only on launch of verified AppIDs, revert to stock (`0 mV`) at boot and on exit, and automatically back off by `+20 mV` if a GPU reset occurs during an undervolt session.

## Config and commands

### 1. Delegate `cpuset`, `io`, and `memory` to the user manager

Create `/etc/systemd/system/user@<uid>.service.d/60-delegation.conf`:

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Apply cleanly without terminating your graphical session:

```bash
sudo systemctl daemon-reload
systemctl --user daemon-reexec
```

Never run `systemctl restart user@<uid>.service` from inside a Wayland session—it tears down the compositor and all running windows.

### 2. Configure `systemd-oomd` and `game.slice`

Raise the zram swap backstop in `/etc/systemd/oomd.conf.d/30-swap-backstop.conf`:

```ini
[OOM]
SwapUsedLimit=95%
```

Create `~/.config/systemd/user/game.slice.d/50-game-protect.conf` (do **not** set `ManagedOOMSwap=continue`—systemd 262 only accepts `auto|kill` and rejects `continue` as a syntax error; exemption comes from placement outside `app.slice`):

```ini
[Slice]
MemoryLow=4G
```

Ensure `MemoryLow=8G` is also set on `user.slice`, `user-<uid>.slice`, and `user@<uid>.service` so kernel memory protection propagates down to `game.slice`.

Launch games (or Sunshine Big Picture) inside `game.slice`:

```bash
systemd-run --user --scope --slice=game.slice -p KillMode=none %command%
```

Verify active `oomd` limits and confirm zero `io.max` throttling exists:

```bash
oomctl
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'
cat /proc/pressure/io
```

If `/proc/pressure/io` shows `full avg10 > 5` while `iostat -x 1 3` shows low `%util`, check for a stray `io.max` cap immediately.

### 3. Freeze heavy jobs during play with `game-yield`

Wrap builds, test suites, scrubs, and background indexing in `cgroup.freeze` so they pause cleanly during matches and resume automatically when the game closes:

```bash
#!/usr/bin/env bash
# Usage: game-yield <unit-name> -- <command...>
set -u
unit="$1"; shift
[ "${1:-}" = "--" ] && shift

systemd-run --user --quiet --collect --unit="$unit" \
  -p Nice=19 -p CPUSchedulingPolicy=idle -p IOSchedulingClass=idle \
  --working-directory="$PWD" "$@" || exit 1

frozen=0
while systemctl --user is-active -q "$unit"; do
  if pgrep -x GameThread >/dev/null; then
    [ "$frozen" -eq 0 ] && systemctl --user freeze "$unit" && frozen=1
  elif [ "$frozen" -eq 1 ]; then
    systemctl --user thaw "$unit" && frozen=0
  fi
  sleep 2
done
```

### 4. Per-AppID AMD GPU undervolt helper (`pp_od_clk_voltage`)

Require explicit AppID matching and reset to `0 mV` at boot and exit (`amdgpu` sysfs overdrive requires `amdgpu.ppfeaturemask` enabled in kernel parameters):

```bash
# Apply -60 mV for a verified AppID
printf 'vo -60\n' > /sys/class/drm/card1/device/pp_od_clk_voltage
printf 'c\n'      > /sys/class/drm/card1/device/pp_od_clk_voltage

# Revert to stock (0 mV) on exit or for unverified AppIDs
printf 'vo 0\n'   > /sys/class/drm/card1/device/pp_od_clk_voltage
printf 'c\n'      > /sys/class/drm/card1/device/pp_od_clk_voltage
```

Check across all boots for GPU resets (`journalctl -k` alone only checks the current boot):

```bash
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

## Failure modes and honest limits

- **Unthrottled Btrfs commits can still spike once:** Removing `io.max` eliminates sustained multi-second lock contention, but heavy background snapshot creation or container image extraction can still cause a brief commit pause if not frozen with `game-yield` / `systemctl --user freeze`.
- **Kernel OOM vs. `systemd-oomd`:** Moving a game to `game.slice` stops `systemd-oomd` from killing it early, not the kernel OOM killer. Pair `game.slice` with a small root helper that sets `oom_score_adj = -300` on the game process tree (`SteamAppId=...`) if you run heavy memory workloads concurrently.
- **Zram heap paging in background JVMs/apps:** Lazy heaps (such as `-Xms512m -Xmx8196m`) drift into zram and trigger >100 major faults/s on game cores when touched. Check `/proc/<pid>/stat` field 12 (`majflt`) and pin `-Xms` equal to `-Xmx` when RAM permits.
- **Focus-stealing hangs under Hyprland:** Default `misc.focus_on_activate = true` can let background windows fight a fullscreen Proton title for focus, triggering `Hang detected on GameThread: win32u.dll` without producing a coredump. Set `hl.config({ misc = { focus_on_activate = false } })` in `~/.config/hypr/looknfeel.lua`.
- **Per-AppID undervolts do not fix unstable hardware:** If a game triggers a `ring gfx_0.0.0 timeout` at stock voltage (`0 mV`), the fault lies in the driver/shader layer (`vkd3d-proton`/RADV) or cooling, not the voltage offset.

## Further reading

- [Wayland Raw Accel & Input](wayland-raw-accel-and-input.md) — sub-compositor mouse acceleration and pointer isolation
- [Wine & Proton Traps](wine-and-proton-traps.md) — fixing `PROTON_LOG` `fsnotify` stalls, `ntsync` hangs, and installer failures
- [ROCm Local TTS & VRAM](../local-ai/rocm-local-tts-and-vram.md) — VRAM admission guards and yielding local AI services when gaming starts
- [Backups & Disk Survival](backups-and-disk-survival.md) — Btrfs subvolume layout so Steam and shader caches stay out of snapshots
