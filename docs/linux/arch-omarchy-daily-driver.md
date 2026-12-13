---
description: Daily-driver workstation architecture for Arch Linux, Omarchy, and Hyprland 0.55+ Lua configs—covering user-space overlays, warm Catppuccin theming, privilege traps, and reversible udev rules.
---

# Arch + Omarchy + Hyprland as a Daily Driver

Workstation architecture for running Arch Linux with Omarchy and Hyprland (0.55+ Lua config) without losing your customizations to distro updates or breaking privilege boundaries.

## Problem

Daily-driver Linux setups usually fail in one of two opposite ways:

- **Too rigid:** Immutable distributions (Fedora Silverblue/Bazzite with `rpm-ostree`) and declarative flake graphs (NixOS) protect you from drift, but turn a mid-week kernel patch, custom `ntdll.so` rebuild, or compositor hotfix into a packaging detour.
- **Too fragile:** Unstructured Arch setups where you edit files in `/usr/share/`, run desktop scripts with bare `sudo`, or install third-party shell widgets unchecked get wiped on the next package upgrade or leave root-equivalent sockets exposed to every bar widget.

On top of that, coming from Windows or macOS makes it tempting to treat desktop shell files like registry tweaks—editing vendor files directly and wondering why updates overwrite them or break session startup.

## What actually works

The reliable middle ground is **opinionated base + strict user-space overlay**: let Omarchy manage the packaged baseline under `/usr/share/omarchy/`, keep every personal edit inside `~/.config/`, validate Hyprland Lua configs before reloading, and treat desktop plugins and update hooks as untrusted code.

| Layer | Vendor-owned (read-only reference) | User-owned (editable overlay) | Survives `omarchy update` |
|---|---|---|---|
| Window manager | `/usr/share/omarchy/default/hypr/` | `~/.config/hypr/*.lua` | Yes |
| Shell bar, dock & panels | `/usr/share/omarchy/` Quickshell QML | `~/.config/omarchy/shell.json`, `~/.config/omarchy/plugins/<user>.<name>/` | Yes |
| Themes | Built-in theme directories | `~/.config/omarchy/themes/<name>/` | Yes |
| Lifecycle hooks | Package hook dispatchers | `~/.config/omarchy/hooks/<event>.d/` | Yes |
| Session env vars | Default UWSM environment | `~/.config/uwsm/env.d/` | Yes |

### Lessons from migrating off Windows, NixOS, and immutable Fedora

Four years of hopping across Windows, NixOS, immutable Fedora (`rpm-ostree` + `distrobox` + Flatpaks + Podman), and Arch converged on one rule: **keep the base reversible and inspectable, not frozen behind an abstraction you have to fight at 3 a.m.**

- **From Windows:** Never store local workstation state only inside GUI settings panels. Keep configs as plain files you can diff, roll back with Btrfs snapshots, and validate from a terminal.
- **From NixOS / `rpm-ostree`:** Declarative rollbacks are genuinely valuable (see the archived [`nixos-homelab`](https://github.com/lennertvhoy/nixos-homelab) tour), but Btrfs root/home snapshots paired with explicit user overlays in `~/.config/` give you the same safety net without forcing every one-off C daemon, `udev` rule, or Proton tweak through a custom derivation or `rpm-ostree` layering rebuild.
- **From manual Arch ricing:** Start from a maintained baseline (Omarchy) so fonts, portals, lockscreen, and UWSM session plumbing work out of the box, then override only the deltas you actually care about.

### The privilege trap: Quickshell plugins, hooks, and the `docker` group

Two subtle privilege boundaries catch experienced Linux users off guard:

1. **Quickshell plugins run unsandboxed inside the long-lived desktop shell process.** Any plugin under `~/.config/omarchy/plugins/<user>.<name>/` shares full access to your user session, files, SSH agent, and D-Bus.
2. **Update hooks run in the wake of an update's `sudo` window.** Scripts placed in `~/.config/omarchy/hooks/<event>.d/` (`post-update`, `pre-refresh-pacman`, `theme-set`, `post-boot`, `font-set`, `battery-low`) execute automatically on lifecycle events.
3. **The `docker` group makes both root-equivalent.** Because `/var/run/docker.sock` grants unprompted root on the host via bind-mounting `/`, adding your desktop user to the `docker` group means any third-party Quickshell widget or compromised hook effectively holds root access. Audit every third-party plugin statically before enabling it, and use rootless Podman or rootless Docker instead of the `docker` group.

## Config and commands

### 1. Edit only user overlays and validate Hyprland Lua

Hyprland 0.55+ uses Lua-native configuration (`~/.config/hypr/*.lua`); legacy `hyprlang` `.conf` syntax is deprecated. Always validate after editing:

```bash
hyprctl reload && hyprctl configerrors
```

Note that `hyprctl binds` reports Lua-defined keybindings with the generic dispatcher `__lua`. Inspect your `~/.config/hypr/*.lua` files directly when auditing keybindings instead of relying on `hyprctl binds`.

### 2. Run diagnostics non-interactively

When troubleshooting or capturing system state from scripts or subshells, pass `--no-sudo --print` so `omarchy-debug` never blocks on a `sudo` prompt or tries to install packages interactively:

```bash
omarchy-debug --no-sudo --print
```

### 3. Keep `pkexec` reason prompts and executed commands in sync

When a desktop script needs non-terminal elevation via `pkexec`, never duplicate the command string between the polkit reason registration and the `pkexec` invocation. Build one Bash array and pass it to both:

```bash
cmd=(install -d -m 0755 /etc/myapp)
omarchy-shell -q omarchy.polkit expect "${cmd[*]}" "Create /etc/myapp configuration directory"
pkexec "${cmd[@]}"
```

Using a single array prevents quoting drift or argument mismatch that causes the polkit dialog to reject or mislabel the elevated command.

### 4. Reversible hardware defaults (`udev`)

Instead of mutating kernel boot arguments or vendor files for per-device tuning, use narrow `udev` drop-ins under `/etc/udev/rules.d/` that can be deleted in one command. For example, setting the NVMe I/O scheduler to `none` (avoiding unnecessary `kyber` queue overhead on modern NVMe drives):

```udev
# /etc/udev/rules.d/60-nvme-scheduler.rules
ACTION=="add|change", KERNEL=="nvme[0-9]*n[0-9]*", ATTR{queue/scheduler}="none"
```

Reload and verify:

```bash
sudo udevadm control --reload-rules && sudo udevadm trigger --subsystem-match=block
cat /sys/block/nvme0n1/queue/scheduler
```

### 5. Synchronized warm theming (`omarchy-warm-catppuccin-theme`)

Custom themes drop cleanly into `~/.config/omarchy/themes/<name>/` with a single `colors.toml` source of truth that updates Hyprland borders, bar widgets, Neovim, and terminals together. [`omarchy-warm-catppuccin-theme`](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme) shifts standard Catppuccin Mocha onto warm charcoal and restrained amber accents:

```bash
# Install and apply the warm Catppuccin user theme overlay
git clone https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme.git \
  ~/.config/omarchy/themes/warm-catppuccin
omarchy-theme-set warm-catppuccin
```

```toml
# Core palette anchors in colors.toml (warm charcoal + amber, zero neon)
accent     = "#d9a441"   # restrained warm amber
background = "#181715"   # warm charcoal base
foreground = "#e6e0d6"   # soft paper ink
selection  = "#2d2a25"   # subtle elevated surface
```

## Failure modes and honest limits

- **Hyprland Lua event breaks across minor releases:** In Hyprland 0.56 to 0.57 (PR `#16221`), `workspace.created` was renamed to `workspace.created_early`, shifting `workspace.created` to fire later. Upgrading Hyprland ahead of shell Lua reconcilers breaks workspace tracking and scratchpads. Gate major compositor bumps by testing your `~/.config/hypr/*.lua` files inside a nested headless Hyprland session before rebooting your main desktop.
- **Stale Limine `resume=` kernel arguments:** If you remove a swapfile without deleting `/etc/limine-entry-tool.d/resume.conf`, subsequent `limine-update` runs re-inject dead `resume=` and `resume_offset=` parameters into every boot entry. Also note that `limine-update` has **no `--help` flag**—passing any argument executes the real bootloader update.
- **What this boundary does not prevent:** Keeping configs in `~/.config/` protects against package updates overwriting your tweaks, but it does not automatically merge upstream schema changes inside `shell.json` or breaking Hyprland Lua API changes. Read release diffs and run `hyprctl configerrors` after every compositor or shell upgrade.

## Further reading

- [Wayland Hotplug, Crash Forensics & Desktop Ergonomics](wayland-hotplug-and-ergonomics.md)
- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md)
- [Encrypted Backups, Btrfs Traps & Disk-Creep Survival](backups-and-disk-survival.md)
- [Headless Agent Desktop](../safety/headless-agent-desktop.md)
- [`omarchy-warm-catppuccin-theme` on GitHub](https://github.com/lennertvhoy/omarchy-warm-catppuccin-theme) — warm Catppuccin Mocha palette for Omarchy
- [`nixos-homelab` (Archived)](https://github.com/lennertvhoy/nixos-homelab) — earlier declarative Linux experiment
- [Hyprland Lua Config Wiki](https://wiki.hypr.land/)
