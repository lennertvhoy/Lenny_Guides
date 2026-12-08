# Dotfiles, Config Snippets & `~/.local/bin` One-Liners

Copy-pasteable Linux, Hyprland, systemd, `udev`, networking, Git, and storage snippets distilled from daily-driver workstation debugging.

## Problem

Useful fixes rarely fail because you forgot the concept—they fail because one missing systemd drop-in line, one wrong `udev` key, or one typo in a cleanup command leaves a session killed, a device still root-only, or an active lock corrupted. Keeping small, verified drop-ins in one drawer prevents re-inventing the same plumbing under time pressure.

## What actually works

Drop every system change in the narrowest reversible scope:

- **User-space desktop config:** `~/.config/` (Hyprland Lua, UWSM env, Quickshell, launchers).
- **Hardware & kernel defaults:** One-purpose files in `/etc/udev/rules.d/` or `/etc/systemd/system/<unit>.d/`.
- **Personal helpers:** Self-contained scripts in `~/.local/bin/` with explicit lock checks and zero hard-coded personal paths.

## Config and commands

### Hyprland & Omarchy

Disable focus-stealing activation loops (`~/.config/hypr/looknfeel.lua`):

```lua
hl.config({
  misc = {
    focus_on_activate = false,
  },
})
```

Validate Hyprland Lua edits and check non-interactive Omarchy diagnostics:

```bash
hyprctl reload && hyprctl configerrors
omarchy-debug --no-sudo --print
```

Keep `pkexec` polkit reason strings identical to the executed command array:

```bash
cmd=(install -d -m 0755 /etc/myapp)
omarchy-shell -q omarchy.polkit expect "${cmd[*]}" "Create /etc/myapp directory"
pkexec "${cmd[@]}"
```

Watch Hyprland `socket2` monitor and workspace transitions live:

```bash
socat -U - "UNIX-CONNECT:$XDG_RUNTIME_DIR/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket2.sock" \
  | grep --line-buffered -E '^(monitoradded|monitorremoved|workspace|moveworkspace)>>'
```

### `systemd` & `udev` Drop-Ins

Delegate `cpuset` and `io` controllers to the user manager (`/etc/systemd/system/user@<uid>.service.d/60-delegation.conf`):

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

Reload without killing your active Wayland session (**never** run `systemctl restart user@<uid>.service`):

```bash
sudo systemctl daemon-reload && systemctl --user daemon-reexec
```

Raise the `systemd-oomd` swap backstop on zram-heavy desktops (`/etc/systemd/oomd.conf.d/30-swap-backstop.conf`):

```ini
[OOM]
SwapUsedLimit=95%
```

Launch a process or game inside an isolated `game.slice` excluded from `app.slice`'s `ManagedOOMSwap=kill`:

```bash
systemd-run --user --scope --slice=game.slice -p KillMode=none -- <command>
```

Hardened loopback user service defaults (for local web UIs exposed only via Tailscale Serve):

```ini
[Service]
UMask=0077
EnvironmentFile=%h/.config/myservice/env
ExecStartPre=/usr/bin/chmod 0700 %h/.local/share/myservice
```

Grant unprivileged `uaccess` to a specific mouse `evdev` interface and `/dev/uinput` (`/etc/udev/rules.d/70-raw-accel.rules`):

```udev
KERNEL=="event*", SUBSYSTEM=="input", ATTRS{idVendor}=="XXXX", ATTRS{idProduct}=="YYYY", ENV{ID_INPUT_MOUSE}=="1", TAG+="uaccess"
KERNEL=="uinput", SUBSYSTEM=="misc", TAG+="uaccess"
```

Set NVMe I/O scheduler to `none` (`/etc/udev/rules.d/60-nvme-scheduler.rules`):

```udev
ACTION=="add|change", KERNEL=="nvme[0-9]*n[0-9]*", ATTR{queue/scheduler}="none"
```

### Networking (IPv4 Preference, Mullvad, Tailscale)

Fix 4-second dual-stack `getaddrinfo()` stalls when IPv6 is dropped by a VPN tunnel (`/etc/gai.conf`):

```text
precedence ::ffff:0:0/96  100
```

Launch an isolated work browser profile outside Mullvad without excluding the shared binary:

```bash
#!/usr/bin/env bash
set -euo pipefail
url="${1:?usage: work-browser <url>}"
runner=()
if command -v mullvad-exclude >/dev/null && systemctl is-active --quiet mullvad-daemon; then
  runner=(mullvad-exclude)
fi
exec "${runner[@]}" /usr/bin/chromium --app="$url" --user-data-dir="$HOME/.local/share/work-webapps/chromium"
```

Ensure inbound Tailscale replies bypass Mullvad's policy table (`priority 5199`) while non-tailnet traffic still uses the tunnel:

```bash
ip rule add from all lookup 52 priority 100
ip route get <tailnet-peer-ip>   # expect: dev tailscale0 table 52
ip route get 1.1.1.1             # expect: dev wg0-mullvad
```

### Crash Forensics & Performance Checks

Search kernel ring timeouts and GPU resets across **all** boots (not just the current boot):

```bash
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

Inspect recent userspace segfaults:

```bash
coredumpctl list
coredumpctl info <pid>
```

Check for hidden `io.max` cgroup throttles causing system stalls while NVMe `iostat -x` `%util` looks low:

```bash
cat /proc/pressure/io
grep -r . /sys/fs/cgroup --include=io.max 2>/dev/null | grep -v ': *$'
```

Verify a running Wine/Proton process is not writing 200k lines/s of debug traces:

```bash
tr '\0' '\n' < /proc/$(pgrep -x GameThread | head -1)/environ | grep -E '^(PROTON_LOG|WINEDEBUG)='
```

### Git, Btrfs, `rclone`, & Disk Hygiene

Take and verify a full mirror before rewriting Git history or running aggressive `git gc`:

```bash
git clone --mirror /path/to/repo /path/to/backups/repo-pre-cleanup.git
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

Check Btrfs subvolumes and shared reflink footprint:

```bash
sudo btrfs subvolume list -o /home
btrfs filesystem du -s ~/Games ~/vms ~/.cache
```

Verify only newly synced encrypted files with `rclone cryptcheck`:

```bash
rclone sync "$SNAP_DIR" "<crypt-remote>:" --drive-use-trash=false --combined /tmp/rclone-combined.txt
awk -F'\t' '$1 ~ /^[*+]$/ {print $2}' /tmp/rclone-combined.txt > /tmp/verify-paths.txt
rclone cryptcheck "$SNAP_DIR" "<crypt-remote>:" --files-from-raw /tmp/verify-paths.txt
```

Find top disk consumers and prune `uv` safely without breaking active `uvx` tools:

```bash
du -xhd 2 ~ | sort -h | tail -n 25
fuser ~/.cache/uv/.lock 2>/dev/null || UV_LOCK_TIMEOUT=1800 uv cache prune
```

## Failure modes and honest limits

- **Replace placeholders before pasting:** `<uid>`, `<pid>`, `<tailnet-peer-ip>`, `<crypt-remote>`, and `XXXX`/`YYYY` USB IDs are host-specific; running them verbatim will error or target nothing.
- **Distribution assumptions:** `omarchy-*` commands and `~/.config/hypr/*.lua` assume Omarchy on Arch with Hyprland 0.55+; `systemd` slice/delegation rules assume unified cgroup v2.
- **No silent auto-apply:** Drop-ins under `/etc/udev/rules.d/` and `/etc/systemd/system/` require explicit reload commands (`udevadm control --reload-rules`, `systemctl daemon-reload`) to take effect on a live boot.

## Further reading

- [Arch + Omarchy + Hyprland as a Daily Driver](arch-omarchy-daily-driver.md)
- [Wayland Hotplug, Crash Forensics & Desktop Ergonomics](wayland-hotplug-and-ergonomics.md)
- [Encrypted Backups, Btrfs Traps & Disk-Creep Survival](backups-and-disk-survival.md)
- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md)
- [Mullvad & Tailscale](../systems/mullvad-and-tailscale.md)
