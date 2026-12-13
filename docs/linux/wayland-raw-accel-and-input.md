---
description: Sub-compositor mouse acceleration on Wayland and XWayland using a zero-dependency C evdev-to-uinput proxy (wayland-raw-accel), uaccess udev rules, Hyprland auto-switching, and a playable 3D aim benchmark.
---

# Sub-Compositor Raw Accel on Wayland (`evdev` → `uinput`)

Custom mouse acceleration curves for Wayland and XWayland games using a zero-dependency C userspace daemon (`wayland-raw-accel`), unprivileged `uaccess` udev rules, and per-window Hyprland switching.

## Problem

Under X11, tools like `xinput`, `xset`, or custom Xorg `libinput` configuration snippets could shape pointer acceleration globally or per device. Wayland removes that shared X server input pipeline, and raw-input games (including most Wine and Proton titles) bypass compositor pointer settings altogether:

- **Compositor curves stop at the game boundary.** Wayland compositors apply acceleration only to normal pointer motion. Games using the `zwp_relative_pointer_v1` and `zwp_pointer_constraints_v1` protocols—or XWayland raw input—read unaccelerated relative deltas directly from `libinput`.
- **Out-of-tree kernel HID modules are brittle.** Kernel-space drivers (such as `leetmouse` forks) must be rebuilt across kernel upgrades, fail under kernel API changes, and cannot tell whether your crosshair is in a ranked match or on a desktop browser window.
- **Naive multi-monitor fixes trap the cursor.** Enabling Wine's `GrabFullscreen` registry setting keeps the pointer inside the game display, but locks the cursor when opening menus or alt-tabbing.

## What actually works

Run a small userspace proxy directly below `libinput` (`accel-proxy` in [`wayland-raw-accel`](https://github.com/lennertvhoy/wayland-raw-accel)). Instead of modifying the kernel or patching the compositor, the daemon intercepts raw input events between the kernel `evdev` node and a virtual `/dev/uinput` clone:

```mermaid
flowchart LR
    Mouse["Physical Mouse (/dev/input/eventX)"] -->|"EVIOCGRAB (pointer only)"| Proxy["accel-proxy (C userspace daemon)"]
    Hypr["Hyprland activewindow>> IPC"] -->|"mode = auto"| Proxy
    Cfg["Config + SIGUSR1 hot-reload"] --> Proxy
    Proxy -->|"cm/s curve + sub-count carry"| Uinput["/dev/uinput virtual clone"]
    Uinput --> Libinput["libinput / Wayland / XWayland"]
    Libinput --> App["Raw-input Game or Desktop"]
```

Four design choices make this reliable on a daily-driver workstation:

1. **Pointer-only `EVIOCGRAB`:** The daemon opens and exclusively grabs only the configured mouse pointer `evdev` node (`ID_INPUT_MOUSE=1`). Composite wireless dongles often expose separate keyboard and consumer-control event nodes; leaving those untouched prevents media keys or dongle firmware buttons from disappearing.
2. **Physical hand speed (`cm/s`) with sub-count carry:** Raw counts depend on hardware DPI, so curves evaluate physical speed in `cm/s` using calibrated DPI and a time-weighted exponential moving average (`window_ms`). Scaled deltas are rounded back to integers, and the fractional remainder (`rx`, `ry`) is carried into the next frame so micro-adjustments at low gains never vanish into truncation error.
3. **Fail-safe kernel cleanup:** Because the grab and the virtual device are tied to open file descriptors, killing `accel-proxy` or crashing immediately makes the kernel release `EVIOCGRAB` and destroy the `/dev/uinput` clone. Your physical mouse falls back to `libinput` within one frame—you never lose pointer control.
4. **Window-aware auto-switching (`activewindow>>`):** In `mode = auto`, `accel-proxy` listens to Hyprland's socket2 IPC (`activewindow>>`) and applies the curve only while the focused window matches `focus_class` (for example `steam_app_2073850`). Desktop windows receive 1:1 flat motion, and config changes apply live via `SIGUSR1`.

| Curve family | Behavior | Best suited for |
|---|---|---|
| `classic` | Flat `base` up to `offset_cm_s`, smooth zero-slope knee (`1 - exp(-x^2)`), capped at `base * cap` | Predictable 1:1 tracking at low speeds with faster 180° turns |
| `sync` | Pivots around `sync_cm_s` (`gain = base`), scaling via `motivity ^ tanh(...)` | Raw Accel "Synchronous" feel where slow and fast zones scale smoothly around one anchor speed |
| `table` | Monotone cubic Hermite spline (Fritsch–Carlson / Butland) through `point = <cm/s> <gain>` knots in `ln(speed)` | Custom shapes or separate sideways (`x_point`) and directional gain tuning |

For testing curves without guessing, `wayland-raw-accel` includes a playable 3D Canvas aim-tracking benchmark at **[lennertvhoy.github.io/wayland-raw-accel](https://lennertvhoy.github.io/wayland-raw-accel/)** (runs standalone in any browser with Pointer Lock, or locally via `finals-accel tracktest` for blind paired A/B trials that hot-reload `accel-proxy` between rounds).

## Config and commands

### 1. Grant unprivileged `uaccess` permissions

Never run a mouse proxy as root or add your user to the `input` group (which grants every session process read access to your keyboard, turning any compromised script into a keylogger). Instead, tag only the mouse's pointer node and `/dev/uinput` with `TAG+="uaccess"`, which grants access exclusively to the active seat user.

Look up your mouse's USB vendor and product IDs:

```bash
lsusb
udevadm info --query=property /dev/input/eventX | grep -E 'ID_VENDOR_ID|ID_MODEL_ID|ID_INPUT_MOUSE'
```

Create `/etc/udev/rules.d/72-wayland-raw-accel.rules` (replace `VVVV` and `MMMM` with your lowercase hex IDs):

```udev
ACTION=="remove", GOTO="wayland_raw_accel_end"
SUBSYSTEM=="input", KERNEL=="event*", ENV{ID_INPUT_MOUSE}=="1", ENV{ID_VENDOR_ID}=="VVVV", ENV{ID_MODEL_ID}=="MMMM", TAG+="uaccess"
KERNEL=="uinput", SUBSYSTEM=="misc", TAG+="uaccess"
LABEL="wayland_raw_accel_end"
```

Reload udev rules and re-trigger input nodes:

```bash
sudo udevadm control --reload
sudo udevadm trigger --action=change --subsystem-match=input
sudo udevadm trigger --action=change --subsystem-match=misc
```

### 2. Build, calibrate DPI, and configure `accel-proxy`

Clone and build [`wayland-raw-accel`](https://github.com/lennertvhoy/wayland-raw-accel), then find your exact `evdev` device name:

```bash
make build && make test
libinput list-devices | grep -E 'Device:|Kernel:'
```

Place your config at `~/.config/finals-mouse-accel/config` (start from `config.default`):

```ini
device = Example Gaming Mouse
dpi.Example Gaming Mouse = 1600

mode = auto
focus_class = steam_app_2073850

curve = sync
base = 1.0
window_ms = 5
sync_cm_s = 35
motivity = 1.4
gamma = 1.0
smooth = 0.5
```

Validate the config and inspect the curve without grabbing any hardware:

```bash
./accel-proxy --config ~/.config/finals-mouse-accel/config --check
./accel-proxy --config ~/.config/finals-mouse-accel/config --print-curve --dpi 1600
```

Sample `--print-curve` table for the `sync` config above (`base = 1.0`, `sync_cm_s = 35`, `motivity = 1.4`, `dpi = 1600`):

```text
# speed (cm/s)   counts/ms (@1600 DPI)   effective gain   180-deg feel
    5.0           0.31                    0.742            micro-tracking (slow zone)
   15.0           0.94                    0.834            smooth target tracking
   35.0           2.20                    1.000            sync pivot (1:1 base)
   60.0           3.78                    1.186            flick acceleration
  100.0           6.30                    1.348            fast 180-deg snap
  150.0           9.45                    1.394            asymptotic cap (1.40)
```

Verify sub-millisecond userspace hop overhead on a live session with `--stats`:

```text
$ finals-accel stats
device: Example Gaming Mouse (1600 DPI, 1000 Hz) | mode: auto (active: steam_app_2073850)
events forwarded: 148,920 | sub-count carry drops: 0
hop latency histogram (evdev read -> uinput write):
  < 0.10 ms : 94.2%
  0.10–0.25 ms :  5.4%
  0.25–0.50 ms :  0.4%
  > 1.00 ms :  0.0%  (p99: 0.18 ms)
```

Pair curve edits with blind A/B tracking rounds in the standalone **[3D Canvas Aim Benchmark](https://lennertvhoy.github.io/wayland-raw-accel/)** (desktop mouse + Pointer Lock) or locally via `finals-accel tracktest`.

Measure true sensor DPI (for example across the 29.7 cm long edge of an A4 sheet) and install the systemd user unit:

```bash
make install
finals-accel measure --cm 29.7 --apply
finals-accel install
```

Manage and verify the running daemon:

```bash
finals-accel status
finals-accel set motivity 1.45    # validates, writes config, sends SIGUSR1
finals-accel curve
```

### 3. Constrain multi-monitor cursors cleanly

Avoid setting `GrabFullscreen` in Wine's `user.reg`. Instead, run `cursor-guard.py` (included in `wayland-raw-accel`), which watches XFixes cursor visibility over XWayland and locks the pointer to the game window only when the game itself hides the cursor.

## Failure modes and honest limits

- **Hyprland-specific window switching:** `mode = auto` and `cursor-guard.py` rely on Hyprland's socket2 IPC (`activewindow>>`). On Sway, GNOME, or KDE Plasma, use `mode = always` or toggle the unit explicitly with `finals-accel on` / `finals-accel off`.
- **Missing DPI turns the curve into 1:1 passthrough:** If `dpi` (or `dpi.<Device Name>`) is omitted or `0`, `accel-proxy` refuses to guess and passes motion through flat. Always run `finals-accel measure` or set the hardware DPI explicitly.
- **Wrong `evdev` node on composite dongles:** Many wireless mice register multiple `/dev/input/event*` entries under similar names. Verify with `libinput list-devices` and ensure the udev rule includes `ENV{ID_INPUT_MOUSE}=="1"` so keyboard/macro endpoints are never grabbed.
- **Game-tuned presets:** The built-in presets, default `focus_class`, and recoil profiles in the CLI target *THE FINALS*, though `accel-proxy` itself works for any Wayland or XWayland application once `device`, `dpi`, and `focus_class` are set.
- **Virtual device latency:** Adding one userspace `evdev` → `uinput` hop costs sub-millisecond poll/write overhead, and `accel-proxy` includes an age histogram (`--stats`) to detect scheduling stalls; keep `CPUWeight=800` in the user service unit and avoid pinning the proxy onto throttled background cores.

## Further reading

- [`wayland-raw-accel` repository](https://github.com/lennertvhoy/wayland-raw-accel) — C source, CLI, `aimmodel.py`, `cursor-guard.py`, and `e2e.py` kernel round-trip test script
- [Playable 3D Canvas Aim Benchmark](https://lennertvhoy.github.io/wayland-raw-accel/) — standalone browser Pointer Lock benchmark for testing curves
- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md) — CPU pinning, `game-yield`, `systemd-oomd` isolation, and per-AppID GPU tuning
- [Wayland Hotplug & Ergonomics](wayland-hotplug-and-ergonomics.md) — Hyprland monitor hotplug handling and `misc.focus_on_activate = false`
