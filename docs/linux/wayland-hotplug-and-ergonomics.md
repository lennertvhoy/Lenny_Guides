# Wayland Hotplug, Crash Forensics & Desktop Ergonomics

Keeping multi-monitor Wayland workspaces deterministic across display hotplugs, preventing Wine/Proton focus-stealing freezes, and tracing GPU or desktop shell crashes across reboots.

## Problem

On multi-monitor Wayland desktops with a virtual or headless output (for game streaming or isolated GUI workspaces), unplugging or power-cycling a physical monitor often causes open windows to vanish onto an invisible display, scramble workspace numbers, or crash the compositor. At the same time, two common diagnostics fail quietly:

- `journalctl -k` only searches the **current** boot, hiding the GPU reset that killed the previous session.
- Wine/Proton games appear to "freeze" with zero coredump when the real culprit is a Wayland window focus-stealing loop.

## What actually works

### The 3-actor monitor hotplug postmortem { #display }

*First check when a GUI launches invisibly:* Compare `echo "$WAYLAND_DISPLAY"` in the launching shell against your active compositor socket and run `hyprctl monitors all` to see whether a `HEADLESS-*` virtual output captured the workspace or window.

When a physical monitor disconnects while a virtual output (`HEADLESS-*`) exists, **three independent actors** react in sequence and fight over workspace ownership:

1. **Hyprland core (`CMonitor::onDisconnect`):** Immediately evacuates workspaces to the *first other monitor in `MonitorState::monitors()`* (`m.get() != this`) with **no filter for virtual/headless outputs**, recording `m_lastMonitor` by connector name. If a `HEADLESS-*` output sits earlier in the monitor list, every physical workspace gets dumped onto the invisible virtual output.
2. **Shell per-monitor reconciler (e.g., Omarchy `monitor-workspaces.lua`):** Maintains permanent 10-workspace blocks (`0: 1-10`, `1: 11-20`, ...) keyed by monitor description or connector name in `~/.local/state/omarchy/monitor-workspaces`. It has no headless special case, runs `merge()` **1 second after `monitor.removed`** (renumbering orphaned workspaces via `workspace.change_id`), and never frees allocated blocks.
3. **Custom display reconcilers & streaming capture:** Connector-keyed user scripts race with `merge()`, while `dpmsStatus` dark-monitor checks misread freshly re-enumerated ports. On top of that, Sunshine (`capture = wlr`) can misresolve `output_name = <HEADLESS-NAME>` onto a physical display (Sunshine `#5087`).

```mermaid
sequenceDiagram
    participant Phys as Physical Monitor (DP-1)
    participant HL as Hyprland Core (CMonitor)
    participant Lua as Shell Reconciler (monitor-workspaces.lua)
    participant Virt as Virtual Output (HEADLESS-1)
    participant Sun as Sunshine (capture = wlr)

    Phys--xHL: Unplug / sleep (monitorremoved)
    Note over HL: No virtual/headless filter in onDisconnect()
    HL->>Virt: Evacuate workspaces to first monitor != this
    HL-->>Lua: Emit monitor.removed event
    Note over Lua: 1s timer starts; synchronous moves in<br/>monitorremoved risk compositor SEGV
    Lua->>Virt: merge() after +1.0s renumbers orphaned<br/>workspaces via workspace.change_id
    Note over Sun: output_name by HEADLESS name can hit #5087<br/>and capture wrong physical display
    Sun->>Virt: Use numeric output_name index (e.g. 1)
```

Four rules eliminate vanishing windows and hotplug crashes:

1. **Never move workspaces synchronously inside `monitorremoved`.** Hyprland emits the event mid-teardown; moving focus or workspaces onto a mirroring or stale monitor pointer can segfault the compositor. Defer all recovery with `hl.timer` (`>= 1 s`) or debounced `socket2` retries (`1 s`, `3 s`, `7 s`).
2. **Key physical display rules by `desc:`, not connector name.** USB-C docks and DisplayPort MST hubs renumber `DP-*` connectors across wakes.
3. **Isolate virtual/headless workspaces using `name:...` (IDs `<= -1337`) or `special:...`.** Numeric workspace reconcilers skip named and special workspaces because `regular()` only processes `id > 0` non-special workspaces.
4. **Record before patching.** Run a read-only Hyprland `socket2` listener that snapshots monitors, workspaces, and windows at `+0.3s`, `+1.5s`, `+4s`, and `+12s` after a hotplug event before touching any rule.

### Stopping focus-stealing hangs and tracing crashes accurately

- **Desktop & Wine ergonomics:** Set `misc.focus_on_activate = false` in `~/.config/hypr/looknfeel.lua`. Without it, activation requests bounce focus between Wine/Proton helpers and desktop windows, triggering `Hang detected on GameThread: win32u.dll` freezes that look like GPU stalls.
- **Kernel GPU resets across reboots:** Always query `_TRANSPORT=kernel` instead of `-k` so crashed prior boots are included.
- **Process crash forensics:** Use `coredumpctl` to separate benign shutdown tray races from D-Bus churn and lost VRAM contexts.

## Config and commands

### 1. Hyprland Lua ergonomics (`~/.config/hypr/looknfeel.lua`)

Disable activation focus-stealing and verify syntax immediately:

```lua
-- ~/.config/hypr/looknfeel.lua
hl.config({
  misc = {
    focus_on_activate = false,
  },
})
```

```bash
hyprctl reload && hyprctl configerrors
```

### 2. Sunshine headless capture configuration

When streaming a virtual output via `wlr` capture, bind by numeric index instead of connector string to avoid `#5087`, and prefer H.264/HEVC over AV1 on AMD VAAPI if GBM buffer allocation fails (`#4197`):

```ini
capture = wlr
output_name = 1
```

If Sunshine hits `SEGV_ACCERR` inside `__run_exit_handlers` (`exit()` after `Main loop has exited`) due to lingering GLib/Qt6/GTK tray threads, set `system_tray = disabled` or ensure `Restart=on-failure` is active on the user service.

### 3. Search kernel logs across crashed boots

`journalctl -k` implies `-b` (current boot only). Search all boots from the last week for GPU timeouts and wedged rings:

```bash
journalctl _TRANSPORT=kernel --since "7 days ago" | grep -E 'ring .* timeout|GPU reset|wedged'
```

### 4. Inspect process coredumps and Wine crash logs

```bash
# List recent crashes and inspect stack trace / signal details
coredumpctl list
coredumpctl info <pid>
```

Known signatures to recognize immediately:

| Signature | Root cause | Fix |
|---|---|---|
| `QQuickItem::mapToScene` <- `QQuickDeliveryAgentPrivate::contextMenuTargets` (`SIGSEGV` in Quickshell) | StatusNotifierItem D-Bus tray churn (daemon restarting its tray icon repeatedly) | Fix the external daemon's tray lifecycle; stop hourly restarts |
| `SEGV_ACCERR` in `__run_exit_handlers` (Sunshine) | Active tray threads racing static destructors on exit | Set `system_tray = disabled` and `Restart=on-failure` |
| `Hang detected on GameThread: win32u.dll` (in game `Saved/Crashes/.../CrashContext.runtime-xml`) | Window focus-stealing loop (no coredump produced) | Set `misc = { focus_on_activate = false }` |
| `ring gfx_0.0.0 timeout` + `MES reset failed` + `MODE1 reset` | GPU VRAM lost; Hyprland aborts because EGL/Vulkan contexts cannot recover | Revert unstable per-title GPU undervolt / check thermals |

### 5. Read-only `socket2` hotplug recorder

Attach to `$XDG_RUNTIME_DIR/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket2.sock` to log monitor and workspace state transitions before modifying reconciler scripts:

```bash
socat -U - "UNIX-CONNECT:$XDG_RUNTIME_DIR/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket2.sock" \
  | grep --line-buffered -E '^(monitoradded|monitorremoved|workspace|moveworkspace)>>'
```

## Failure modes and honest limits

- **Lost VRAM (`MODE1 reset`) is unrecoverable in-session:** Once the kernel resets GPU VRAM, Hyprland loses its compositor textures and aborts cleanly to TTY/display manager. No Lua timer or reconciler can rescue an open Wayland session after a hardware GPU reset.
- **Connector-name rules still break across docks:** Any script that stores `DP-3` instead of `desc:<model-serial>` will silently mismatch after a Thunderbolt/USB-C dock re-enumeration.
- **Quickshell D-Bus tray crashes originate outside the shell:** Until upstream StatusNotifierItem handling tolerates rapid teardown during context-menu delivery, fixing the offending background daemon (so it stops recreating its tray registration) is required.

## Further reading

- [Arch + Omarchy + Hyprland as a Daily Driver](arch-omarchy-daily-driver.md)
- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md)
- [Wine & Proton Traps](wine-and-proton-traps.md)
- [Headless Agent Desktop](../safety/headless-agent-desktop.md)
