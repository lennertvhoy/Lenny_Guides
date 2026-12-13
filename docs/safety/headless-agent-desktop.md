---
title: Headless Hyprland Desktop for GUI Agents
description: Run GUI-capable AI agents inside an invisible nested Hyprland compositor on a virtual HEADLESS output so autonomous clicks and screenshots never hijack your live desktop.
---

# Headless Hyprland Desktop for GUI Agents

Running GUI-capable AI agents inside an invisible nested Hyprland compositor on a virtual `HEADLESS` output so autonomous browsers, screenshots, and clicks never steal focus or touch your live physical desktop.

!!! warning "Scope of isolation: input and focus only"
    A nested Wayland compositor isolates **display, window focus, keyboard, and mouse input**. It does **not** sandbox the filesystem, network, or credentials. Processes inside the child desktop still run under your Linux user account unless separately containerized (for example with `bubblewrap` or a container).

## Problem

Giving an AI agent direct access to your live Wayland or X11 session causes immediate collisions:

- **Focus and cursor wars:** An agent clicking a browser button or running `hyprctl` moves your cursor while you type in an editor or terminal.
- **Accidental leakage into open windows:** A mistimed paste or `ctrl+v` lands in your active chat, email, or password manager instead of the test browser.
- **Frozen background screenshots:** Moving a nested compositor onto an undisplayed workspace pauses Wayland frame rendering, causing `grim` to hang indefinitely waiting for a frame.
- **Stale-socket false positives:** Checking only whether a Hyprland IPC socket file exists reports `"running"` after a crash, causing agent launches to fail quietly.

## What actually works

Run a **second Hyprland instance** nested inside your main Wayland session, pinned to an invisible `HEADLESS` virtual output workspace (workspaces `21–30`), and pass only that child instance's socket to GUI agents and MCP servers.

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

1. **Strict environment isolation on launch:** Start the child `Hyprland` with `env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE` while passing only the parent `WAYLAND_DISPLAY` (`wayland-1`) as its render transport. The child allocates its own `wayland-2` socket and `HYPRLAND_INSTANCE_SIGNATURE`, and agents receive *only* those child variables.
2. **Serialized startup (`flock`) + PID verification:** Concurrent agent launches spawn duplicate compositors unless startup holds an `flock` lockfile. Status checks query `hyprctl instances -j` and verify with `ps -o comm=` that the PID is a live `Hyprland` process rather than trusting a leftover socket file.
3. **Post-start boundary checks:** Right after startup, verify that the nested `aquamarine` window sits on workspace `21–30` and that the child compositor reports **zero** physical monitors (`HDMI`, `DP`, `eDP`). Abort if either fails.
4. **Scoped child `Xwayland` teardown:** On shutdown, terminate only the nested compositor's direct `Xwayland` child (`pgrep -P "$hypr_pid" -x Xwayland`) before closing Hyprland so the host desktop's `:0` Xwayland server stays untouched.
5. **Hidden-workspace screenshot capture:** Wayland pauses rendering on undisplayed workspaces, which stalls `grim`. Move the nested `aquamarine` window onto the parent's active virtual `HEADLESS` workspace (still invisible on every physical display), run `timeout 15 grim -t png`, and restore workspace, focus, and cursor inside a `trap ... EXIT INT TERM` handler.

## Config and commands

### 1. Minimal nested compositor config

Save a dedicated config at `~/.config/agent-desktop/hyprland.conf`:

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

In your main desktop's Hyprland config, create a virtual `HEADLESS` output, bind workspace `22` to it, and pin any nested `aquamarine` window off physical screens (*note: Hyprland 0.45+ uses `windowrule` with `match:class`; older releases used `windowrulev2 = workspace 22 silent, class:^(aquamarine)$`*):

```ini
# Virtual headless output (no physical display attached)
monitor = HEADLESS-18, 1920x1080@60, 9999x0, 1
workspace = 22, monitor:HEADLESS-18, persistent:true

# Keep nested agent compositor windows off physical workspaces (Hyprland 0.45+ syntax)
windowrule = workspace 22 silent, match:class ^(aquamarine)$
```

### 3. Safe startup, PID check, and hidden-workspace screenshot pattern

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

Hidden-workspace screenshot capture with `trap` restoration:

```bash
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

For a background worker or MCP server that drives a browser, pass the child Wayland socket and strip `DISPLAY` in `~/.config/systemd/user/<agent-service>.service.d/headless.conf`:

```ini
[Service]
UnsetEnvironment=DISPLAY XAUTHORITY
Environment=WAYLAND_DISPLAY=wayland-2
```

### 5. Verify display targeting before handing to an agent { #display }

<!-- check-procedure -->
- **Check:** Run `HYPRLAND_INSTANCE_SIGNATURE="$CHILD_SIG" hyprctl monitors | grep '^Monitor'` and `HYPRLAND_INSTANCE_SIGNATURE="$PARENT_SIG" hyprctl clients | grep -A4 'class: aquamarine'`, then capture a test frame with `WAYLAND_DISPLAY="$CHILD_SOCK" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png /tmp/agent-check.png && file /tmp/agent-check.png`.
- **Expected:** The child compositor lists only its nested virtual output (no `HDMI`, `DP`, or `eDP`), the parent places `aquamarine` on workspace `21–30`, and `grim` writes a valid PNG without moving your cursor or flashing a physical monitor.
- **If different:** Stop the child instance, confirm `WAYLAND_DISPLAY` and `HYPRLAND_INSTANCE_SIGNATURE` are not leaking from the parent shell, and verify your parent `windowrule` matches your installed Hyprland version syntax.

## Failure modes and honest limits

- **Input/focus isolation only:** Files, network sockets, and user credentials remain shared unless wrapped in `bubblewrap` or a container.
- **GPU and CPU are still shared:** Heavy browser suites inside the nested desktop still consume CPU and VRAM; freeze or pause them during latency-sensitive foreground work.
- **Missing `HEADLESS` monitor breaks `grim`:** Without a virtual `HEADLESS` output on the parent compositor, `grim` either times out or forces the nested window onto a physical monitor.
- **Hyprland syntax evolves across releases:** Check `windowrule` and `hyprctl dispatch` syntax after major Hyprland upgrades so rules and cleanup traps do not silently no-op.

## Further reading

- [Safety Boundaries](boundaries.md): why the live physical desktop is a non-negotiable limit.
- [Secret Hygiene & Exports](secret-hygiene-and-exports.md): OCR-checking screenshots before anything leaves your machine.
- [Gaming Coexistence & cgroup Isolation](../linux/gaming-coexistence-and-x3d.md): yielding background GUI workloads cleanly.
