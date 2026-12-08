# Headless Agent Desktop Isolation

Running GUI-capable AI agents inside an invisible nested Hyprland compositor on a virtual headless output so autonomous browsers, screenshots, and clicks never touch your live physical desktop.

## Problem

Giving an AI agent direct access to your live Wayland or X11 session creates immediate collisions:

- **Focus and cursor wars:** An agent clicking a browser button or dispatching `hyprctl` moves your mouse while you are typing in an editor or terminal.
- **Accidental leakage into open windows:** A mistimed paste or `ctrl+v` lands in your active chat, email, or password manager instead of the test browser.
- **Broken background screenshots:** Moving a nested compositor onto an undisplayed workspace stops Wayland frame rendering, causing `grim` or capture tools to hang indefinitely waiting for a frame.
- **Stale-socket false positives:** Checking only whether a Hyprland IPC socket file exists reports `"running"` after a compositor crash, causing agent launches to fail silently.

## What actually works

Run a **second, isolated Hyprland instance** nested inside your main Wayland session, pinned to an invisible `HEADLESS` virtual output workspace (workspaces `21–30`), and expose only that child instance's socket to GUI agents and MCP servers.

```mermaid
flowchart TB
    subgraph Live["Parent Wayland Session (wayland-1)"]
        Phys["Physical Monitors (HDMI / DP / eDP)<br/>Workspaces 1-20: Human work only"]
        Headless["Virtual HEADLESS Output<br/>Workspaces 21-30 (Invisible)"]
    end

    subgraph Child["Nested Agent Hyprland (wayland-2)"]
        Win["Nested Compositor Window<br/>(class: aquamarine, pinned to ws 22)"]
        Apps["Agent Browser / GUI Apps<br/>(Isolated cursor, keyboard, Xwayland)"]
    end

    Phys -. "Zero agent input or focus" .-> Apps
    Headless -->|"Hosts hidden surface"| Win
    Win --> Apps
```

### Why this architecture holds up

1. **Strict environment isolation on launch:** Start the child `Hyprland` with `env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE` while passing only the parent `WAYLAND_DISPLAY` (`wayland-1`) as its render transport. The child allocates its own `wayland-2` client socket and its own `HYPRLAND_INSTANCE_SIGNATURE`, and agents receive *only* those child variables.
2. **Serialized startup (`flock`) + PID verification:** Two agents launching at the same time will race and spawn duplicate orphaned compositors unless startup acquires an `flock` lockfile. Status checks read `hyprctl instances -j`, match the instance signature, and verify with `ps -o comm=` that the PID is a live `Hyprland` process—never trusting a leftover socket file alone.
3. **Post-start boundary assertions:** Immediately after startup, verify two invariants and abort (`dispatch exit`) if either fails:
   - The nested `aquamarine` window sits inside the hidden workspace range (`21–30`).
   - The child compositor reports **no** physical monitors (`HDMI`, `DP`, `eDP`).
4. **Scoped child `Xwayland` teardown:** On `stop`, resolve the nested compositor's PID and terminate only its direct `Xwayland` child (`pgrep -P "$hypr_pid" -x Xwayland`) before closing Hyprland. This prevents `Xwayland` from aborting with `"Couldn't add screen"` and never touches the host session's `:0` Xwayland server.
5. **Hidden-workspace screenshot capture fix:** Wayland compositors pause rendering for windows on undisplayed workspaces, which deadlocks `grim`. To capture a screenshot, temporarily move the nested `aquamarine` window onto the parent's active virtual `HEADLESS` output workspace (still invisible to every physical monitor), run `timeout 15 grim -t png`, and restore the original workspace, active window focus, and cursor coordinates inside a `trap ... EXIT INT TERM` handler.

## Config and commands

### 1. Minimal nested compositor config

Save a dedicated config for the child compositor at `~/.config/agent-desktop/hyprland.conf`:

```ini
# Isolated nested Hyprland config for autonomous GUI agents
monitor=,preferred,auto,1

animations {
    enabled = false
}

misc {
    disable_hyprland_logo = true
}
```

### 2. Parent compositor virtual output and window rule

In your main desktop's Hyprland config, create a virtual `HEADLESS` monitor, bind hidden workspaces (`21–30`) to it, and pin any nested `aquamarine` window away from physical monitors:

```ini
# Virtual headless output (no physical display attached)
monitor = HEADLESS-18, 1920x1080@60, 9999x0, 1
workspace = 22, monitor:HEADLESS-18, persistent:true

# Keep nested agent compositor windows off physical workspaces
windowrule = workspace 22 silent, match:class ^(aquamarine)$
```

### 3. Safe startup, PID check, and hidden-workspace screenshot pattern

Key bash primitives for an `agent-desktop` wrapper:

```bash
RUNTIME="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
STATE_DIR="$HOME/.local/state"
LOCK_FILE="$STATE_DIR/agent-desktop.start.lock"

# 1. Serialize concurrent starts
mkdir -p "$STATE_DIR"
exec 8>"$LOCK_FILE"
flock -w 30 8 || { echo "Another start is in progress" >&2; exit 1; }

# 2. Verify instance signature maps to a live Hyprland PID (not a stale socket)
verify_instance_pid() {
  local sig="$1" pid
  pid=$(hyprctl instances -j 2>/dev/null |
    jq -r --arg s "$sig" 'first(.[] | select(.instance == $s) | .pid) // empty')
  [[ "$pid" =~ ^[0-9]+$ ]] && [[ "$(ps -o comm= -p "$pid" 2>/dev/null)" == "Hyprland" ]]
}

# 3. Boot nested Hyprland without inheriting parent X11 or IPC state
env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE \
  WAYLAND_DISPLAY='wayland-1' XDG_RUNTIME_DIR="$RUNTIME" \
  setsid Hyprland -c "$HOME/.config/agent-desktop/hyprland.conf" >> "$STATE_DIR/agent-desktop.log" 2>&1 8>&- &
```

Hidden-workspace screenshot capture with guaranteed `trap` restoration:

```bash
# Move nested window to active HEADLESS workspace -> grim -> restore focus/cursor
restore_parent() {
  hyprctl -i "$PARENT_SIG" dispatch movetoworkspacesilent "$ORIGINAL_WS,address:$WIN_ADDR" >/dev/null 2>&1 || true
  [[ -n "${ACTIVE_WIN:-}" ]] && hyprctl -i "$PARENT_SIG" dispatch focuswindow "address:$ACTIVE_WIN" >/dev/null 2>&1 || true
  [[ -n "${CX:-}" && -n "${CY:-}" ]] && hyprctl -i "$PARENT_SIG" dispatch movecursor "$CX" "$CY" >/dev/null 2>&1 || true
}

trap 'restore_parent; trap - EXIT INT TERM' EXIT INT TERM
hyprctl -i "$PARENT_SIG" dispatch movetoworkspacesilent "$HEADLESS_ACTIVE_WS,address:$WIN_ADDR" >/dev/null
WAYLAND_DISPLAY="$CHILD_SOCK" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png "$OUT_PNG"
restore_parent
trap - EXIT INT TERM
```

### 4. Isolate background agent daemons with systemd

If a background worker or MCP service needs GUI access, inject the child Wayland socket and strip `DISPLAY` in a systemd user drop-in (`~/.config/systemd/user/<agent-service>.service.d/headless.conf`):

```ini
[Service]
UnsetEnvironment=DISPLAY XAUTHORITY
Environment=WAYLAND_DISPLAY=wayland-2
```

### 5. Verify isolation before handing to an agent

Run these checks after booting the nested instance:

```bash
# Child compositor must see ONLY its nested output, never HDMI/DP/eDP
HYPRLAND_INSTANCE_SIGNATURE="$CHILD_SIG" hyprctl monitors | grep '^Monitor'

# Parent compositor must show aquamarine on workspace 21-30
HYPRLAND_INSTANCE_SIGNATURE="$PARENT_SIG" hyprctl clients | grep -A4 'class: aquamarine'

# Screenshot must complete within timeout without touching physical screens
agent-desktop shot /tmp/agent-check.png && file /tmp/agent-check.png
```

## Failure modes and honest limits

- **GPU and CPU are still shared.** Display and input are isolated, not hardware compute. Launching heavy browser suites or local inference inside the nested desktop still contends for VRAM and CPU—pause or yield background GUI suites during latency-sensitive full-screen workloads.
- **No `HEADLESS` monitor means `grim` hangs or falls back slowly.** If your parent Hyprland session lacks a virtual `HEADLESS` monitor, exposing the nested window would push it onto a physical screen or leave `grim` timing out at 15–20 seconds.
- **Parent compositor dependency.** Because the nested instance uses the parent `wayland-1` socket as its render transport, restarting or logging out of your main desktop terminates the nested session.
- **Hyprland dispatcher syntax changes across versions.** Check `hyprctl dispatch` syntax after major Hyprland upgrades (e.g., `movetoworkspacesilent` vs. newer plugin/IPC calls) so cleanup traps never silently no-op.

## Further reading

- [Boundaries: Real Hard Limits vs. Fake Red Tape](./boundaries.md) — why the live physical desktop is a hard limit.
- [Secret Hygiene & Public Exports](./secret-hygiene-and-exports.md) — OCR-checking screenshots before anything leaves your machine.
- [Wayland Hotplug & Ergonomics](../linux/wayland-hotplug-and-ergonomics.md) — managing virtual outputs and monitor rules cleanly on Hyprland.
- [Gaming Coexistence & X3D](../linux/gaming-coexistence-and-x3d.md) — yielding background agent workloads when physical performance matters.
