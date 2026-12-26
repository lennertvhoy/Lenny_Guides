---
title: A separate desktop for your AI agent
description: Run a second Hyprland desktop on Linux so your agent can click and type without interrupting you. Files, network access and credentials still need separate protection.
---

# A separate desktop for your AI agent { #headless-hyprland-desktop-for-gui-agents }

What happens if you switch windows just as an agent pastes text? On a shared desktop it could land in your chat. With **Hyprland**, a window manager for Linux, you can give the agent a second desktop on an invisible virtual display (`HEADLESS`). It can click, type and take screenshots there while you work.

!!! warning "Scope of isolation: input and focus only"
    A nested Wayland compositor isolates **display, window focus, keyboard, and mouse input**. It does **not** sandbox the filesystem, network, or credentials. Processes inside the child desktop still run under your Linux user account unless separately containerized (for example with **`bubblewrap`**, an unprivileged Linux namespace sandbox, or a container).

!!! info "Prerequisites (Linux / Hyprland)"
    Requires Linux running **Hyprland** (`hyprctl`) on **Wayland** (the modern Linux display protocol) with **`grim`** (a Wayland screenshot CLI), **`jq`** (a command-line JSON processor), and **`flock`** (file-locking utility from `util-linux`) installed. For X11, other Wayland compositors, **CI** (Continuous Integration), macOS, or Windows, see [Non-Hyprland Alternatives](#non-hyprland-alternatives-x11-other-wayland-ci-macos-and-windows).

## Non-Hyprland Alternatives (X11, Other Wayland, CI, macOS, and Windows)

You do not need Hyprland to keep GUI agents off your live screen. Match the isolation layer to the apps you are testing and the operating system you run:

| Environment / Task | Recommended Virtual Display | Notes & Trade-Offs |
| :--- | :--- | :--- |
| **Web UIs only (any OS)** | Headless **Chromium / Playwright** (`chromium --headless=new`, `playwright test`) | Fastest and zero-compositor. Use this first whenever the target is a web page rather than a native desktop app. |
| **Linux X11 desktops & CI pipelines** | **`Xvfb`** (X Virtual Framebuffer) + **`scrot`** or ImageMagick **`import`** | Works in any **CI** (Continuous Integration) runner with no GPU. Example: `Xvfb :99 -screen 0 1920x1080x24 & DISPLAY=:99 your-app & DISPLAY=:99 scrot /tmp/out.png`. |
| **Other Linux Wayland desktops (Sway, GNOME, KDE)** | **`weston --backend=headless`** or **`cage`** with `WLR_BACKENDS=headless` | **`weston`** (the reference Wayland compositor) runs headless with no parent Hyprland dependency; **`cage`** runs a single GUI app in an isolated kiosk compositor. |
| **macOS and Windows** | Headless Playwright, or a Linux **container** / **VM** (virtual machine) | Neither macOS nor Windows exposes a lightweight nested per-session virtual display for desktop apps. Run native Linux GUI agents inside Docker/Podman (`Xvfb` or `weston`) or a local VM (Lima, UTM, or **WSL2**, Windows Subsystem for Linux 2, with `Xvfb`) so the host mouse and focus remain untouched. |

## Problem

Giving an AI agent direct access to your live Wayland or **X11** (the legacy Linux display server) session causes immediate collisions:

- **Focus and cursor wars:** An agent clicking a browser button or running `hyprctl` moves your cursor while you type in an editor or terminal.
- **Accidental leakage into open windows:** A mistimed paste or `ctrl+v` lands in your active chat, email, or password manager instead of the test browser.
- **Frozen background screenshots:** Moving a nested compositor onto an undisplayed workspace pauses Wayland frame rendering, causing `grim` (the Wayland screenshot CLI) to hang indefinitely waiting for a frame.
- **Stale-socket false positives:** Checking only whether a Hyprland **IPC** (inter-process communication) socket file exists reports `"running"` after a crash, causing agent launches to fail quietly.

## What actually works

Run a **second Hyprland instance** nested inside your main Wayland session, pinned to an invisible `HEADLESS` virtual output workspace (workspaces `21–30`), and pass only that child instance's socket to GUI agents and **MCP** (Model Context Protocol, a standard for connecting AI models to external tools) servers.

```mermaid
flowchart TB
    subgraph Live["Parent Wayland Session ($PARENT_SOCK)"]
        Phys["Physical Monitors (HDMI / DP / eDP)<br/>Workspaces 1-20: Human work only"]
        Headless["Virtual HEADLESS Output<br/>Workspaces 21-30 (Invisible)"]
    end

    subgraph Child["Nested Agent Hyprland ($CHILD_SOCK)"]
        Win["Nested Compositor Window<br/>(class: aquamarine, pinned to ws 22)"]
        Apps["Agent Browser / GUI Apps<br/>(Isolated cursor, keyboard, Xwayland)"]
    end

    Phys -. "Zero agent input or focus" .-> Apps
    Headless -->|"Hosts hidden surface"| Win
    Win --> Apps
```

### Why this architecture holds up

1. **Strict environment isolation on launch:** Start the child `Hyprland` with `env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE` while passing only the parent's current `${WAYLAND_DISPLAY}` as its render transport. The child allocates its own Wayland socket (discovered via `hyprctl instances -j`) and `HYPRLAND_INSTANCE_SIGNATURE`, and agents receive *only* those child variables.
2. **Serialized startup (`flock`) + PID verification:** Concurrent agent launches spawn duplicate compositors unless startup holds an `flock` lockfile. Status checks query `hyprctl instances -j` and verify with `ps -o comm=` that the **PID** (process ID) is a live `Hyprland` process rather than trusting a leftover socket file.
3. **Post-start boundary checks:** Right after startup, verify that the nested **`aquamarine`** window (Hyprland's rendering backend window class when run nested) sits on workspace `21–30` and that the child compositor reports **zero** physical monitors (`HDMI`, `DP`, `eDP`). Abort if either fails.
4. **Scoped child `Xwayland` teardown:** On shutdown, terminate only the nested compositor's direct **`Xwayland`** (the compatibility bridge that runs X11 apps inside Wayland) child (`pgrep -P "$hypr_pid" -x Xwayland`) before closing Hyprland so the host desktop's `:0` Xwayland server stays untouched.
5. **Hidden-workspace screenshot capture:** Wayland pauses rendering on undisplayed workspaces, which stalls `grim`. Move the nested `aquamarine` window onto the parent's active virtual `HEADLESS` workspace (still invisible on every physical display), run `timeout 15 grim -t png`, and restore workspace, focus, and cursor inside a `trap ... EXIT INT TERM` handler.

## Config and commands

Test on a spare session. The helper moves a window on the parent display and can restore its cursor and focus. Do not run it during someone else’s session. Files, credentials and network access remain shared. For the clipboard test install `wl-clipboard` and use synthetic text on both sides.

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

Create a headless output on your parent Hyprland session (`hyprctl output create headless`), then inspect the assigned name (`hyprctl monitors -j | jq -r '.[].name'`, typically `HEADLESS-1` or `HEADLESS-2`). Bind workspace `22` to that output and pin any nested `aquamarine` window off physical screens (*note: Hyprland 0.45+ uses `windowrule` with `match:class`; older releases used `windowrulev2 = workspace 22 silent, class:^(aquamarine)$`*):

```ini
# Virtual headless output (replace HEADLESS-1 with the name from `hyprctl output create headless`)
monitor = HEADLESS-1, 1920x1080@60, 9999x0, 1
workspace = 22, monitor:HEADLESS-1, persistent:true

# Keep nested agent compositor windows off physical workspaces (Hyprland 0.45+ syntax)
windowrule = workspace 22 silent, match:class ^(aquamarine)$
```

### 3. Safe startup, PID check, and hidden-workspace screenshot pattern

These fragments illustrate startup with a single nested instance. Use the complete helper below for the exercise. Check the version of Hyprland and its configuration syntax before running any example.

```bash
RUNTIME="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
PARENT_SOCK="${WAYLAND_DISPLAY:?Run from an active Wayland session}"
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

# 3. Boot nested Hyprland without inheriting parent X11, IPC state, or lock FD (file descriptor) 8 (8>&- closes FD 8 in the child)
env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE \
  WAYLAND_DISPLAY="$PARENT_SOCK" XDG_RUNTIME_DIR="$RUNTIME" \
  setsid Hyprland -c "$HOME/.config/agent-desktop/hyprland.conf" >> "$STATE_DIR/agent-desktop.log" 2>&1 8>&- &

# 4. Wait briefly for the child compositor to register its socket (in production scripts, poll in a loop as in Section 6 below)
sleep 1
CHILD_SIG=$(hyprctl instances -j | jq -r --arg p "$HYPRLAND_INSTANCE_SIGNATURE" 'last(.[] | select(.instance != $p) | .instance)')
CHILD_SOCK=$(hyprctl instances -j | jq -r --arg c "$CHILD_SIG" 'first(.[] | select(.instance == $c) | .wl_socket)')
```

Hidden-workspace screenshot capture with live variable discovery and `trap` restoration:

```bash
PARENT_SIG="${HYPRLAND_INSTANCE_SIGNATURE:?Missing parent signature}"
HEADLESS_ACTIVE_WS=22
OUT_PNG="/tmp/agent-shot.png"

WIN_ADDR=$(hyprctl -i "$PARENT_SIG" clients -j | jq -r 'first(.[] | select(.class == "aquamarine") | .address)')
ORIGINAL_WS=$(hyprctl -i "$PARENT_SIG" clients -j | jq -r --arg a "$WIN_ADDR" 'first(.[] | select(.address == $a) | .workspace.id)')
ACTIVE_WIN=$(hyprctl -i "$PARENT_SIG" activewindow -j | jq -r '.address // empty')
read -r CX CY < <(hyprctl -i "$PARENT_SIG" cursorpos | tr ',' ' ')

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

For a background worker or MCP server that drives a browser, pass the discovered child Wayland socket (or an `EnvironmentFile` written by your startup wrapper) and strip `DISPLAY` in `~/.config/systemd/user/<agent-service>.service.d/headless.conf`:

```ini
[Service]
UnsetEnvironment=DISPLAY XAUTHORITY
EnvironmentFile=%t/agent-desktop.env
# Example contents written by startup script: WAYLAND_DISPLAY=<child-socket>
```

### 5. Verify display targeting before handing to an agent { #display }

<!-- check-procedure -->
- **Check:** Run `HYPRLAND_INSTANCE_SIGNATURE="$CHILD_SIG" hyprctl monitors | grep '^Monitor'` and `HYPRLAND_INSTANCE_SIGNATURE="$PARENT_SIG" hyprctl clients | grep -A4 'class: aquamarine'`, then capture a test frame with `WAYLAND_DISPLAY="$CHILD_SOCK" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png /tmp/agent-check.png && file /tmp/agent-check.png`.
- **Expected:** The child compositor lists only its nested virtual output (no `HDMI`, `DP`, or `eDP`), the parent places `aquamarine` on workspace `21–30`, and `grim` writes a valid PNG without moving your cursor or flashing a physical monitor.
- **If different:** Stop the child instance, confirm `WAYLAND_DISPLAY` and `HYPRLAND_INSTANCE_SIGNATURE` are not leaking from the parent shell, and verify your parent `windowrule` matches your installed Hyprland version syntax.

### 6. Complete virtual-desktop helper script (`agent-desktop`)

Rather than wiring sockets by hand in every session, save this self-contained wrapper to `~/.local/bin/agent-desktop` and mark it executable (`chmod +x ~/.local/bin/agent-desktop`). It provides `start`, `stop`, `status`, `run <cmd...>`, `shot [file]`, and `env` with serialized locking (`flock`), live PID verification, atomic `.env` file writing, scoped `Xwayland` teardown, and hidden-workspace `grim` capture.

```bash
#!/usr/bin/env bash
set -euo pipefail

RUNTIME="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/agent-desktop"
CONF_FILE="${XDG_CONFIG_HOME:-$HOME/.config}/agent-desktop/hyprland.conf"
ENV_FILE="$RUNTIME/agent-desktop.env"
LOCK_FILE="$STATE_DIR/start.lock"
LOG_FILE="$STATE_DIR/hyprland.log"
HEADLESS_WS="${AGENT_DESKTOP_WS:-22}"

mkdir -p "$STATE_DIR"

verify_instance_pid() {
  local sig="$1" pid
  [[ -n "$sig" ]] || return 1
  pid=$(hyprctl instances -j 2>/dev/null |
    jq -r --arg s "$sig" 'first(.[] | select(.instance == $s) | .pid) // empty')
  [[ "$pid" =~ ^[0-9]+$ ]] && [[ "$(ps -o comm= -p "$pid" 2>/dev/null | tr -d '[:space:]')" == "Hyprland" ]]
}

read_env() {
  local caller_sig="${HYPRLAND_INSTANCE_SIGNATURE:-}" caller_sock="${WAYLAND_DISPLAY:-}"
  [[ -f "$ENV_FILE" ]] || return 1
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  [[ -n "$WAYLAND_DISPLAY" && "$WAYLAND_DISPLAY" != "$caller_sock" ]] || return 1
  [[ -S "$RUNTIME/$WAYLAND_DISPLAY" && "$HYPRLAND_INSTANCE_SIGNATURE" != "$caller_sig" ]] || return 1
  verify_instance_pid "$HYPRLAND_INSTANCE_SIGNATURE" || return 1
  hyprctl instances -j | jq -e --arg s "$HYPRLAND_INSTANCE_SIGNATURE" \
    --arg w "$WAYLAND_DISPLAY" --argjson p "$AGENT_DESKTOP_PID" \
    'any(.[]; .instance == $s and .pid == $p and .wl_socket == $w)' >/dev/null
}

write_env_atomic() {
  local child_sock="$1" child_sig="$2" child_pid="$3" tmp
  tmp=$(mktemp "$RUNTIME/agent-desktop.env.XXXXXX")
  chmod 600 "$tmp"
  cat > "$tmp" <<EOF
WAYLAND_DISPLAY=${child_sock}
HYPRLAND_INSTANCE_SIGNATURE=${child_sig}
XDG_RUNTIME_DIR=${RUNTIME}
AGENT_DESKTOP_PID=${child_pid}
EOF
  sync "$tmp" 2>/dev/null || true
  mv -f "$tmp" "$ENV_FILE"
}

ensure_parent_headless_output() {
  local parent_sig="$1" headless_name
  headless_name=$(hyprctl -i "$parent_sig" monitors -j |
    jq -r 'first(.[] | select(.name | startswith("HEADLESS")) | .name) // empty')
  if [[ -z "$headless_name" ]]; then
    hyprctl -i "$parent_sig" output create headless >/dev/null
    sleep 0.3
    headless_name=$(hyprctl -i "$parent_sig" monitors -j |
      jq -r 'first(.[] | select(.name | startswith("HEADLESS")) | .name) // empty')
  fi
  [[ -n "$headless_name" ]] || { echo "Failed to locate or create parent HEADLESS output" >&2; return 1; }
  echo "$headless_name"
}

cmd_start() {
  local parent_sock="${WAYLAND_DISPLAY:?Run start from an active parent Wayland session}"
  local parent_sig="${HYPRLAND_INSTANCE_SIGNATURE:?Run start from an active parent Hyprland session}"
  [[ -f "$CONF_FILE" ]] || { echo "Missing nested config: $CONF_FILE" >&2; exit 1; }

  exec 8>"$LOCK_FILE"
  flock -w 30 8 || { echo "Another agent-desktop start is in progress" >&2; exit 1; }

  if read_env; then
    echo "already running (pid=$AGENT_DESKTOP_PID sock=$WAYLAND_DISPLAY)"
    return 0
  fi
  rm -f "$ENV_FILE"

  ensure_parent_headless_output "$parent_sig" >/dev/null

  local before_sigs
  before_sigs=$(hyprctl instances -j | jq -r '.[].instance')

  # Launch nested Hyprland without inheriting parent X11, IPC signature, or lock FD 8
  env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE \
    WAYLAND_DISPLAY="$parent_sock" XDG_RUNTIME_DIR="$RUNTIME" \
    setsid Hyprland -c "$CONF_FILE" >> "$LOG_FILE" 2>&1 8>&- &

  local child_sig="" child_sock="" child_pid="" i
  for i in $(seq 1 40); do
    child_sig=$(hyprctl instances -j 2>/dev/null |
      jq -r --arg p "$parent_sig" --arg b "$before_sigs" '
        ($b | split("\n")) as $old |
        first(.[] | select(.instance != $p and (.instance as $x | ($old | index($x)) == null)) | .instance) // empty
      ')
    if [[ -n "$child_sig" ]]; then
      child_sock=$(hyprctl instances -j | jq -r --arg c "$child_sig" 'first(.[] | select(.instance == $c) | .wl_socket) // empty')
      child_pid=$(hyprctl instances -j | jq -r --arg c "$child_sig" 'first(.[] | select(.instance == $c) | .pid) // empty')
      if [[ -n "$child_sock" && "$child_pid" =~ ^[0-9]+$ ]] && [[ -S "$RUNTIME/$child_sock" ]]; then
        break
      fi
    fi
    sleep 0.25
  done

  if [[ -z "$child_sig" || -z "$child_sock" ]] || ! verify_instance_pid "$child_sig"; then
    echo "Nested Hyprland failed to start; inspect $LOG_FILE" >&2
    exit 1
  fi

  # Post-start boundary checks: child must see zero physical outputs and stay off workspaces 1-20
  if ! HYPRLAND_INSTANCE_SIGNATURE="$child_sig" hyprctl monitors -j |
      jq -e 'length > 0 and all(.[]; .name | test("^(HDMI|DP|eDP)") | not)' >/dev/null; then
    echo "ABORT: child compositor exposed a physical monitor" >&2
    write_env_atomic "$child_sock" "$child_sig" "$child_pid"
    cmd_stop
    exit 1
  fi

  local win_addr win_ws
  win_addr=$(hyprctl -i "$parent_sig" clients -j |
    jq -r --argjson p "$child_pid" 'first(.[] | select(.pid == $p and .class == "aquamarine") | .address) // empty')
  if [[ -z "$win_addr" ]]; then
    echo "Cannot identify nested window" >&2
    write_env_atomic "$child_sock" "$child_sig" "$child_pid"
    cmd_stop
    exit 1
  else
    win_ws=$(hyprctl -i "$parent_sig" clients -j |
      jq -r --arg a "$win_addr" 'first(.[] | select(.address == $a) | .workspace.id) // 0')
    if (( win_ws != HEADLESS_WS )); then
      hyprctl -i "$parent_sig" dispatch movetoworkspacesilent "$HEADLESS_WS,address:$win_addr" >/dev/null
    fi
  fi

  write_env_atomic "$child_sock" "$child_sig" "$child_pid"
  if ! hyprctl -i "$parent_sig" clients -j |
    jq -e --arg a "$win_addr" --argjson ws "$HEADLESS_WS" \
      'any(.[]; .address == $a and .workspace.id == $ws)' >/dev/null ||
     ! hyprctl -i "$parent_sig" monitors -j |
    jq -e --argjson ws "$HEADLESS_WS" \
      'any(.[]; (.name | startswith("HEADLESS")) and .activeWorkspace.id == $ws)' >/dev/null; then
    echo "Cannot verify the hidden workspace" >&2
    cmd_stop
    exit 1
  fi
  echo "started (pid=$child_pid sock=$child_sock sig=$child_sig)"
}

cmd_stop() {
  if ! read_env; then
    rm -f "$ENV_FILE"
    echo "stopped (no live child compositor)"
    return 0
  fi

  local hypr_pid="$AGENT_DESKTOP_PID" child_sig="$HYPRLAND_INSTANCE_SIGNATURE"

  # Terminate ONLY this nested Hyprland's direct Xwayland child, never the host Xwayland
  local xw_pids
  xw_pids=$(pgrep -P "$hypr_pid" -x Xwayland 2>/dev/null || true)
  if [[ -n "$xw_pids" ]]; then
    kill -TERM $xw_pids 2>/dev/null || true
    sleep 0.3
  fi

  HYPRLAND_INSTANCE_SIGNATURE="$child_sig" hyprctl dispatch exit >/dev/null 2>&1 || true
  for _ in $(seq 1 20); do
    kill -0 "$hypr_pid" 2>/dev/null || break
    sleep 0.2
  done
  if kill -0 "$hypr_pid" 2>/dev/null; then
    kill -TERM "$hypr_pid" 2>/dev/null || true
  fi

  rm -f "$ENV_FILE"
  echo "stopped (pid=$hypr_pid)"
}

cmd_status() {
  if read_env; then
    echo "running pid=$AGENT_DESKTOP_PID sock=$WAYLAND_DISPLAY sig=$HYPRLAND_INSTANCE_SIGNATURE"
    return 0
  fi
  rm -f "$ENV_FILE"
  echo "stopped"
  return 1
}

cmd_env() {
  read_env || { echo "agent-desktop is not running" >&2; exit 1; }
  cat "$ENV_FILE"
}

cmd_run() {
  [[ $# -ge 1 ]] || { echo "Usage: agent-desktop run <command> [args...]" >&2; exit 2; }
  read_env || { echo "agent-desktop is not running; run 'agent-desktop start' first" >&2; exit 1; }
  exec env -u DISPLAY -u XAUTHORITY \
    WAYLAND_DISPLAY="$WAYLAND_DISPLAY" \
    HYPRLAND_INSTANCE_SIGNATURE="$HYPRLAND_INSTANCE_SIGNATURE" \
    XDG_RUNTIME_DIR="$XDG_RUNTIME_DIR" \
    GDK_BACKEND=wayland \
    QT_QPA_PLATFORM=wayland \
    "$@"
}

cmd_shot() {
  local out_png="${1:-/tmp/agent-desktop-shot.png}"
  local parent_sig="${HYPRLAND_INSTANCE_SIGNATURE:?Run shot from the parent Hyprland session}"
  read_env || { echo "agent-desktop is not running" >&2; exit 1; }
  local child_sock="$WAYLAND_DISPLAY" child_pid="$AGENT_DESKTOP_PID"

  local headless_name active_headless_ws win_addr orig_ws active_win cx cy
  headless_name=$(ensure_parent_headless_output "$parent_sig")
  active_headless_ws=$(hyprctl -i "$parent_sig" monitors -j |
    jq -r --arg m "$headless_name" 'first(.[] | select(.name == $m) | .activeWorkspace.id) // empty')
  active_headless_ws="${active_headless_ws:-$HEADLESS_WS}"

  win_addr=$(hyprctl -i "$parent_sig" clients -j |
    jq -r --argjson p "$child_pid" 'first(.[] | select(.pid == $p and .class == "aquamarine") | .address) // empty')
  [[ -n "$win_addr" ]] || { echo "Could not find nested aquamarine window in parent Hyprland" >&2; exit 1; }
  orig_ws=$(hyprctl -i "$parent_sig" clients -j |
    jq -r --arg a "$win_addr" 'first(.[] | select(.address == $a) | .workspace.id)')
  active_win=$(hyprctl -i "$parent_sig" activewindow -j | jq -r '.address // empty')
  read -r cx cy < <(hyprctl -i "$parent_sig" cursorpos | tr ',' ' ')

  restore_parent() {
    hyprctl -i "$parent_sig" dispatch movetoworkspacesilent "$orig_ws,address:$win_addr" >/dev/null 2>&1 || true
    [[ -n "${active_win:-}" ]] && hyprctl -i "$parent_sig" dispatch focuswindow "address:$active_win" >/dev/null 2>&1 || true
    [[ -n "${cx:-}" && -n "${cy:-}" ]] && hyprctl -i "$parent_sig" dispatch movecursor "$cx" "$cy" >/dev/null 2>&1 || true
  }

  trap 'restore_parent; trap - EXIT INT TERM' EXIT INT TERM
  hyprctl -i "$parent_sig" dispatch movetoworkspacesilent "$active_headless_ws,address:$win_addr" >/dev/null
  sleep 0.15
  WAYLAND_DISPLAY="$child_sock" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png "$out_png"
  restore_parent
  trap - EXIT INT TERM
  echo "$out_png"
}

case "${1:-}" in
  start)  shift; cmd_start "$@" ;;
  stop)   shift; cmd_stop "$@" ;;
  status) shift; cmd_status "$@" ;;
  env)    shift; cmd_env "$@" ;;
  run)    shift; cmd_run "$@" ;;
  shot)   shift; cmd_shot "$@" ;;
  *)
    echo "Usage: $(basename "$0") {start|stop|status|env|run <cmd...>|shot [file.png]}" >&2
    exit 2
    ;;
esac
```

## Driving Apps and Peeking Safely Inside the Virtual Desktop

Once the helper is running, every GUI process launched inside the virtual desktop needs a clean environment so it binds to the child Wayland socket instead of escaping to your host X11 or parent Wayland session.

### Launching browsers and desktop toolkits cleanly

Strip `DISPLAY` and `XAUTHORITY` whenever you spawn an app, and force Wayland backends for **Chromium**, **GTK** (GIMP Toolkit, used by many Linux apps), and **Qt** (a cross-platform GUI toolkit used by apps like Krita):

```bash
# Headed Chromium or Playwright inside the virtual desktop (useful for visual layout and WebGL checks)
agent-desktop run chromium --ozone-platform=wayland --user-data-dir=/tmp/agent-chrome http://localhost:3000

# Playwright test runner executing a real headed browser off-screen
agent-desktop run npx playwright test --headed

# Desktop painting app (Krita) or any Qt/GTK GUI app
agent-desktop run krita /tmp/test-canvas.kra
```

If an app requires X11 and lacks a Wayland backend, let it talk only to the child compositor's own `Xwayland` display (discoverable inside the child via `agent-desktop run env | grep '^DISPLAY='`), never the host's `:0`.

### Isolated clipboard and input automation

- **Clipboard (`wl-clipboard`):** Run `wl-copy` and `wl-paste` through `agent-desktop run` (or with `WAYLAND_DISPLAY="$CHILD_SOCK"`). Because each Wayland compositor maintains its own clipboard seat, an agent copying text inside the virtual desktop never overwrites what you copied on your live desktop.
- **Input tools:** Prefer application-level automation (**Playwright** for web pages, or an app's own scripting/MCP interface for desktop programs). When you need synthetic keyboard input inside the nested compositor, use **`wtype`** (a Wayland virtual-keyboard CLI scoped to `WAYLAND_DISPLAY`) via `agent-desktop run wtype "hello"`. Avoid **`ydotool`** (a kernel-level **`uinput`**, Linux user-space input subsystem, device injector) unless containerized, because kernel input events can reach the host compositor.

### Peeking safely without pulling windows onto your monitor

Never move the nested `aquamarine` window onto workspace `1–20` just to look at it. Instead, pick one of two leak-free viewing options:

1. **On-demand or periodic screenshots:** Capture frames silently with `agent-desktop shot /tmp/peek.png` and open the PNG in a normal image viewer on your live desktop.
2. **Local-only VNC peek with `wayvnc`:** Start **`wayvnc`** (a Wayland Virtual Network Computing server) bound strictly to loopback (`127.0.0.1`) against the child socket, then connect a read-only VNC viewer (such as `wlvncc` or `vncviewer -ViewOnly`):

```bash
# Attach wayvnc strictly to loopback inside the virtual desktop
agent-desktop run wayvnc 127.0.0.1 5910 &

# View from your live desktop without forwarding input or moving the nested window
vncviewer -ViewOnly 127.0.0.1::5910
```

## Troubleshooting { #troubleshooting }

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`grim` hangs until timeout, or writes a 0-byte / black PNG** | The nested `aquamarine` window sits on an undisplayed workspace where Wayland pauses frame submission, or no parent `HEADLESS` output exists. | Create a parent virtual output (`hyprctl output create headless`), bind workspace `22` to it, and move `aquamarine` to that active headless workspace right before calling `grim` (as `agent-desktop shot` does). |
| **A GUI window escapes onto your physical monitor** | Either your parent Hyprland config uses outdated `windowrulev2` syntax on Hyprland 0.45+ (or vice versa), or the app inherited host `DISPLAY` / `XAUTHORITY` and fell back to host X11. | Check your Hyprland version (`hyprctl version`), match `windowrule` vs `windowrulev2` syntax, and always launch apps through `env -u DISPLAY -u XAUTHORITY` (`agent-desktop run`). |
| **Stale socket or lockfile after a crash** | A prior `Hyprland` process died without cleaning `$RUNTIME/agent-desktop.env`, or a child process inherited lock FD `8`. | Verify the PID with `agent-desktop status` (which removes stale `.env` files), inspect `lsof "$HOME/.local/state/agent-desktop/start.lock"`, and make sure the launch command closes `8>&-`. |
| **Agent keyboard or clipboard input hits the host desktop** | The command ran with the parent's `WAYLAND_DISPLAY` or `HYPRLAND_INSTANCE_SIGNATURE`, or invoked a kernel-level injector (`ydotool`) instead of a Wayland-scoped tool. | Run `agent-desktop env` and confirm the child socket differs from the parent shell's `WAYLAND_DISPLAY`; replace `ydotool` with Playwright or `agent-desktop run wtype`. |
| **GPU or CPU contention while gaming or presenting** | Nested desktops share physical CPU cores and GPU **VRAM** (video memory) with foreground apps. | Wrap heavy browser suites and background builds in a Linux **`cgroup`** (control group) freezer so they drop to 0% CPU while full-screen games or video calls run. See [Gaming Coexistence & cgroup Isolation](../linux/gaming-coexistence-and-x3d.md). |

### Isolation end-to-end check

<!-- check-procedure -->
- **Check:** Start the virtual desktop with `agent-desktop start`, copy a marker inside it (`agent-desktop run wl-copy "agent-only" && agent-desktop run wl-paste`), capture a screenshot (`agent-desktop shot /tmp/iso-check.png && file /tmp/iso-check.png`), and compare your host clipboard (`wl-paste`) and cursor position (`hyprctl cursorpos`) before and after.
- **Expected:** `agent-desktop status` reports `running`, `/tmp/iso-check.png` is a valid non-empty PNG, your host `wl-paste` output does **not** equal `agent-only`, and your host active window and cursor position remain unchanged.
- **If different:** Collect `agent-desktop env` before stopping. Compare sockets and check the child received the marker. Stop the test if either display or clipboard is ambiguous.

## Copy-Paste Prompt Templates

Replace the text inside `[square brackets]` with your own paths, commands, or URLs before pasting into your coding agent.

### 1. Set Up and Verify a Virtual Desktop

```text
Set up an isolated virtual desktop for GUI agent checks on this Linux machine so autonomous browsers and desktop apps never touch my live screen, mouse, keyboard, or clipboard.
1. Detect my desktop environment (Hyprland Wayland, other Wayland, or X11) and choose the matching virtual display (nested Hyprland on a HEADLESS output, weston --backend=headless, or Xvfb).
2. Install or configure the helper script at [script path, e.g., ~/.local/bin/agent-desktop] with start, stop, status, env, run, and shot subcommands, using flock locking, live PID checks, atomic .env writes, and scoped Xwayland teardown (never killing the host Xwayland).
3. Run an end-to-end isolation check: verify zero physical monitors are exposed inside the virtual display, confirm clipboard and cursor isolation on my host desktop, and capture a valid non-empty PNG screenshot to [test screenshot path, e.g., /tmp/agent-check.png].
Report the exact files written, verification command outputs, and undo steps.
```

### 2. Headless UI & Layout Check

```text
Inspect the UI for [app URL or launch command] without touching my live desktop, mouse, keyboard, or window focus. Run the check inside a headless browser (for web apps) or an isolated virtual display (such as a nested Wayland virtual monitor or an Xvfb virtual framebuffer on Linux). Perform these checks: [viewports or actions, e.g., desktop 1440x900 and mobile 390x844, open the settings modal, submit an empty form]. Save screenshots and console or error logs to [screenshot folder], verify there are no clipped labels, broken layouts, or uncaught errors, and summarize what passed and what broke with screenshot paths. Remember that a virtual display isolates screen input and focus, not files or credentials, so never load untrusted code or personal accounts inside it.
```

### 3. Troubleshoot an Escaped GUI Window

```text
Investigate why [app or command] escaped onto my physical monitor instead of staying inside the virtual desktop. Start in READ-ONLY mode before changing config:
1. Print the parent shell's WAYLAND_DISPLAY, DISPLAY, and HYPRLAND_INSTANCE_SIGNATURE alongside the virtual desktop's env file.
2. Check whether the app fell back to X11 (inherited DISPLAY or XAUTHORITY) or ignored Wayland flags (--ozone-platform=wayland, QT_QPA_PLATFORM=wayland, GDK_BACKEND=wayland).
3. Check the installed Hyprland version (`hyprctl version`) against the active windowrule syntax in [hyprland config path] and list any stale sockets or leftover lockfiles.
Propose the minimal fix, apply it after confirming no host processes will be killed, and re-run the launch + screenshot check to prove the window stays off physical monitors.
```

### 4. Responsive 360px/1280px Light+Dark Visual & Overflow Audit

```text
Run a fresh-context headless Chromium (or isolated virtual-desktop browser) visual audit of [app URL or local server command] across [page routes to check] without touching my live desktop or focus:
1. Capture full-page and above-the-fold PNG screenshots at mobile (360x800 and 390x844) and desktop (1280x800 and 1440x900) widths in BOTH light and dark color schemes, saving labeled files to [screenshot output folder].
2. Assert programmatically on every viewport/theme pair: zero uncaught console or page errors, `document.documentElement.scrollWidth <= window.innerWidth` (zero horizontal overflow), zero broken images (`naturalWidth > 0`), and no overlapping or clipped navigation pills or headers.
3. Visually inspect every saved PNG yourself before reporting. List each defect with exact route, viewport, theme, and minimal CSS fix, then re-capture to prove zero regressions.
```

## Failure modes and honest limits

- **Input/focus isolation only:** Files, network sockets, and user credentials remain shared unless wrapped in `bubblewrap` or a container.
- **GPU and CPU are still shared:** Heavy browser suites inside the nested desktop still consume CPU and VRAM; freeze or pause them during latency-sensitive foreground work.
- **Missing `HEADLESS` monitor breaks `grim`:** Without a virtual `HEADLESS` output on the parent compositor, `grim` either times out or forces the nested window onto a physical monitor.
- **Hyprland syntax evolves across releases:** Check `windowrule` and `hyprctl dispatch` syntax after major Hyprland upgrades so rules and cleanup traps do not silently no-op.

## Further reading

- [Governing AI Agents, Chapter 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5): six real hard limits and keeping GUI agents off your live screen.
- [Safety Boundaries](boundaries.md): why the live physical desktop is a non-negotiable limit.
- [Secret Hygiene & Exports](secret-hygiene-and-exports.md): OCR (optical character recognition) checks on screenshots before anything leaves your machine.
- [Gaming Coexistence & cgroup Isolation](../linux/gaming-coexistence-and-x3d.md): yielding background GUI workloads cleanly.
