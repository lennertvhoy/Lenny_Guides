---
title: Headless Hyprland-desktop voor GUI-agents
description: Draai AI-agents met grafische interface in een onzichtbare geneste Hyprland-compositor op een virtuele HEADLESS-uitvoer zodat automatische kliks en screenshots nooit je live bureaublad kapen.
lang: nl
---

# Headless Hyprland-desktop voor GUI-agents

AI-agents met een grafische interface (**GUI**) draaien binnen een onzichtbare, geneste **Hyprland**-compositor (een tegelende Wayland-vensterbeheerder) op een virtuele `HEADLESS`-uitvoer, zodat geautomatiseerde browsers, screenshots en kliks nooit focus stelen of je echte fysieke bureaublad aanraken.

!!! info "Vereisten (Linux / Hyprland)"
    Vereist Linux met **Hyprland** (`hyprctl`) op **Wayland** (het moderne Linux-schermprotocol) en geïnstalleerde pakketten **`grim`** (een Wayland-screenshot-CLI), **`jq`** (een JSON-verwerker voor de commandoregel) en **`flock`** (bestandsvergrendeling uit `util-linux`). Voor X11, andere Wayland-compositors, **CI** (Continuous Integration), macOS of Windows, zie [Alternatieven buiten Hyprland](#non-hyprland-alternatives).

!!! warning "Bereik van isolatie: enkel invoer en focus"
    Een geneste Wayland-compositor isoleert **schermweergave, vensterfocus, toetsenbord- en muisinvoer**. Hij sandboxt het bestandssysteem, het netwerk of je sleutels **niet**. Processen in het kind-bureaublad draaien nog steeds onder jouw Linux-gebruikersaccount tenzij je ze apart in een container zet (bijvoorbeeld met **`bubblewrap`**, een niet-geprivilegieerde Linux-namespace-sandbox, of een container).

## Alternatieven buiten Hyprland (X11, andere Wayland, CI, macOS en Windows) { #non-hyprland-alternatives }

Je hebt geen Hyprland nodig om GUI-agents van je echte scherm weg te houden. Stem de isolatielaag af op de apps die je test en het besturingssysteem waarop je draait:

| Omgeving / Taak | Aanbevolen virtueel scherm | Aandachtspunten en afwegingen |
| :--- | :--- | :--- |
| **Alleen web-UI's (elk OS)** | Headless **Chromium / Playwright** (`chromium --headless=new`, `playwright test`) | Snelst en zonder compositor. Gebruik dit eerst telkens wanneer het doel een webpagina is en geen native desktopapp. |
| **Linux X11-desktops en CI-pipelines** | **`Xvfb`** (X Virtual Framebuffer) + **`scrot`** of ImageMagick **`import`** | Werkt in elke **CI**-runner (Continuous Integration) zonder GPU. Voorbeeld: `Xvfb :99 -screen 0 1920x1080x24 & DISPLAY=:99 your-app & DISPLAY=:99 scrot /tmp/out.png`. |
| **Andere Linux Wayland-desktops (Sway, GNOME, KDE)** | **`weston --backend=headless`** of **`cage`** met `WLR_BACKENDS=headless` | **`weston`** (de referentie-Wayland-compositor) draait headless zonder ouder-Hyprland; **`cage`** draait één GUI-app in een geïsoleerde kioskcompositor. |
| **macOS en Windows** | Headless Playwright, of een Linux-**container** / **VM** (virtuele machine) | Noch macOS noch Windows biedt een lichte geneste virtuele display per sessie voor desktopapps. Draai native Linux GUI-agents in Docker/Podman (`Xvfb` of `weston`) of in een lokale VM (Lima, UTM of **WSL2**, Windows Subsystem for Linux 2, met `Xvfb`) zodat hostmuis en focus ongemoeid blijven. |

## Probleem

Een AI-agent rechtstreeks toegang geven tot je live Wayland- of **X11**-sessie (de oudere Linux-displayserver) levert meteen botsingen op:

- **Gevecht om focus en cursor:** Een agent die op een browserknop klikt of `hyprctl` draait, verplaatst je cursor terwijl jij in een editor of terminal typt.
- **Per ongeluk plakken in open vensters:** Een verkeerd getimede `ctrl+v` belandt in je openstaande chat, e-mail of wachtwoordkluis in plaats van in de testbrowser.
- **Bevroren screenshots op de achtergrond:** Een geneste compositor naar een niet-getoonde workspace verplaatsen pauzeert de Wayland-beeldopbouw, waardoor `grim` (de Wayland-screenshot-CLI) eindeloos blijft wachten op een beeldframe.
- **Valse positieven door verouderde sockets:** Alleen checken of een Hyprland-**IPC**-socketbestand (inter-process communication) bestaat, meldt `"running"` na een crash, waardoor nieuwe agentstarts stilzwijgend mislukken.

## Wat in de praktijk werkt

Draai een **tweede Hyprland-instantie** genest binnen je hoofd-Waylandsessie, vastgepind op een onzichtbare virtuele `HEADLESS`-uitvoerworkspace (workspaces `21–30`), en geef enkel de socket van die kind-instantie door aan GUI-agents en **MCP**-servers (Model Context Protocol, een standaard om AI-modellen aan externe tools te koppelen).

```mermaid
flowchart TB
    subgraph Live["Ouder-Waylandsessie ($PARENT_SOCK)"]
        Phys["Fysieke monitoren (HDMI / DP / eDP)<br/>Workspaces 1-20: Enkel menselijk werk"]
        Headless["Virtuele HEADLESS-uitvoer<br/>Workspaces 21-30 (Onzichtbaar)"]
    end

    subgraph Child["Geneste Agent-Hyprland ($CHILD_SOCK)"]
        Win["Genest compositorvenster<br/>(klasse: aquamarine, gepind op ws 22)"]
        Apps["Agentbrowser / GUI-apps<br/>(Geïsoleerde cursor, toetsenbord, Xwayland)"]
    end

    Phys -. "Nul agentinvoer of focus" .-> Apps
    Headless -->|"Host verborgen oppervlak"| Win
    Win --> Apps
```

### Waarom deze opzet standhoudt

1. **Strikte omgevingsisolatie bij opstarten:** Start de kind-`Hyprland` met `env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE` terwijl je enkel de huidige `${WAYLAND_DISPLAY}` van de ouder doorgeeft als rendertransport. Het kind maakt zijn eigen Wayland-socket aan (op te vragen via `hyprctl instances -j`) en zijn eigen `HYPRLAND_INSTANCE_SIGNATURE`, en agents krijgen *alleen* die kindvariabelen.
2. **Geserialiseerd opstarten (`flock`) + PID-controle:** Gelijktijdige agentstarts spawnen dubbele compositors tenzij de opstart een `flock`-vergrendelbestand vasthoudt. Statuscontroles bevragen `hyprctl instances -j` en verifiëren met `ps -o comm=` dat het **PID** (proces-ID) echt een levend `Hyprland`-proces is in plaats van op een achtergebleven socketbestand te vertrouwen.
3. **Grenscontroles meteen na opstart:** Controleer vlak na opstart dat het geneste **`aquamarine`**-venster (de renderklasse van Hyprland wanneer hij genest draait) op workspace `21–30` staat en dat de kind-compositor **nul** fysieke monitoren (`HDMI`, `DP`, `eDP`) ziet. Breek meteen af als een van beide faalt.
4. **Gerichte afbouw van kind-`Xwayland`:** Beëindig bij het afsluiten alleen het rechtstreekse **`Xwayland`**-kindproces (de compatibiliteitslaag die X11-apps in Wayland draait) van deze geneste compositor (`pgrep -P "$hypr_pid" -x Xwayland`) voordat je Hyprland sluit, zodat de `:0`-Xwayland-server van je echte desktop ongemoeid blijft.
5. **Screenshots nemen van een verborgen workspace:** Wayland pauzeert rendering op niet-getoonde workspaces, wat `grim` doet vastlopen. Verplaats het geneste `aquamarine`-venster naar de actieve virtuele `HEADLESS`-workspace van de ouder (nog steeds onzichtbaar op elk fysiek scherm), draai `timeout 15 grim -t png` en herstel workspace, focus en cursor binnen een `trap ... EXIT INT TERM`-handler.

## Configuratie en commando's

Test in een aparte sessie. Het script verplaatst een venster op het bovenliggende bureaublad en kan de muisaanwijzer en de focus terugzetten. Gebruik het niet terwijl iemand daar werkt. Bestanden, aanmeldgegevens en netwerk blijven gedeeld. Installeer `wl-clipboard` en gebruik aan beide kanten fictieve tekst.

### 1. Minimale geneste compositorconfiguratie

Bewaar een aparte configuratie op `~/.config/agent-desktop/hyprland.conf`:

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

### 2. Virtuele uitvoer en vensterregel op de oudercompositor

Maak een headless uitvoer aan in je hoofd-Hyprlandsessie (`hyprctl output create headless`) en lees daarna de toegewezen naam uit (`hyprctl monitors -j | jq -r '.[].name'`, doorgaans `HEADLESS-1` of `HEADLESS-2`). Koppel workspace `22` aan die uitvoer en houd elk genest `aquamarine`-venster weg van fysieke schermen (*let op: Hyprland 0.45+ gebruikt `windowrule` met `match:class`; oudere versies gebruikten `windowrulev2 = workspace 22 silent, class:^(aquamarine)$`*):

```ini
# Virtual headless output (replace HEADLESS-1 with the name from `hyprctl output create headless`)
monitor = HEADLESS-1, 1920x1080@60, 9999x0, 1
workspace = 22, monitor:HEADLESS-1, persistent:true

# Keep nested agent compositor windows off physical workspaces (Hyprland 0.45+ syntax)
windowrule = workspace 22 silent, match:class ^(aquamarine)$
```

### 3. Veilig opstarten, PID-controle en screenshotpatroon op verborgen workspace

Deze fragmenten tonen de opstart met één geneste sessie. Gebruik voor de oefening het volledige script hieronder. Controleer eerst de versie van Hyprland en de bijbehorende syntaxis.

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

Screenshot nemen op een verborgen workspace met live opvraging van variabelen en herstel via `trap`:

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

### 4. Achtergrond-agentdaemons isoleren met systemd

Geef voor een achtergrondworker of MCP-server die een browser aanstuurt de gevonden kind-Waylandsocket door (of een `EnvironmentFile` dat door je opstartscript wordt geschreven) en strip `DISPLAY` in `~/.config/systemd/user/<agent-service>.service.d/headless.conf`:

```ini
[Service]
UnsetEnvironment=DISPLAY XAUTHORITY
EnvironmentFile=%t/agent-desktop.env
# Example contents written by startup script: WAYLAND_DISPLAY=<child-socket>
```

### 5. Schermdoel controleren voordat je overdraagt aan een agent { #display }

<!-- check-procedure -->
- **Controle:** Draai `HYPRLAND_INSTANCE_SIGNATURE="$CHILD_SIG" hyprctl monitors | grep '^Monitor'` en `HYPRLAND_INSTANCE_SIGNATURE="$PARENT_SIG" hyprctl clients | grep -A4 'class: aquamarine'`, en neem daarna een testframe met `WAYLAND_DISPLAY="$CHILD_SOCK" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png /tmp/agent-check.png && file /tmp/agent-check.png`.
- **Verwacht:** De kind-compositor toont enkel zijn geneste virtuele uitvoer (geen `HDMI`, `DP` of `eDP`), de ouder plaatst `aquamarine` op workspace `21–30` en `grim` schrijft een geldige PNG zonder je cursor te verplaatsen of op een fysiek scherm te knipperen.
- **Indien anders:** Stop de kind-instantie, controleer dat `WAYLAND_DISPLAY` en `HYPRLAND_INSTANCE_SIGNATURE` niet lekken vanuit de oudershell en kijk na of je `windowrule` in de ouder overeenkomt met de syntaxis van jouw geïnstalleerde Hyprland-versie.

### 6. Volledig hulpscript voor het virtuele bureaublad (`agent-desktop`)

In plaats van in elke sessie met de hand sockets te koppelen, bewaar je dit zelfstandige script op `~/.local/bin/agent-desktop` en maak je het uitvoerbaar (`chmod +x ~/.local/bin/agent-desktop`). Het biedt `start`, `stop`, `status`, `run <cmd...>`, `shot [file]` en `env` met geserialiseerde vergrendeling (`flock`), controle op een levend PID, atomair schrijven van `.env`, gerichte afbouw van `Xwayland` en `grim`-opnames op de verborgen workspace.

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

## Apps aansturen en veilig meekijken op het virtuele bureaublad

Zodra het hulpscript draait, moet elk GUI-proces dat in het virtuele bureaublad start een schone omgeving krijgen zodat het zich bindt aan de kind-Waylandsocket in plaats van te ontsnappen naar je host-X11 of ouder-Waylandsessie.

### Browsers en desktop-toolkits proper opstarten

Strip `DISPLAY` en `XAUTHORITY` telkens wanneer je een app opstart en dwing Wayland-backends af voor **Chromium**, **GTK** (GIMP Toolkit, gebruikt door veel Linux-apps) en **Qt** (een platformonafhankelijke GUI-toolkit gebruikt door apps zoals Krita):

```bash
# Headed Chromium or Playwright inside the virtual desktop (useful for visual layout and WebGL checks)
agent-desktop run chromium --ozone-platform=wayland --user-data-dir=/tmp/agent-chrome http://localhost:3000

# Playwright test runner executing a real headed browser off-screen
agent-desktop run npx playwright test --headed

# Desktop painting app (Krita) or any Qt/GTK GUI app
agent-desktop run krita /tmp/test-canvas.kra
```

Vereist een app X11 zonder Wayland-backend, laat ze dan alleen praten met de eigen `Xwayland`-display van de kindcompositor (binnen het kind op te vragen met `agent-desktop run env | grep '^DISPLAY='`), nooit met `:0` van de host.

### Geïsoleerd klembord en invoerautomatisering

- **Klembord (`wl-clipboard`):** Draai `wl-copy` en `wl-paste` via `agent-desktop run` (of met `WAYLAND_DISPLAY="$CHILD_SOCK"`). Omdat elke Wayland-compositor zijn eigen klembord-seat beheert, overschrijft een agent die tekst kopieert in het virtuele bureaublad nooit wat jij op je echte desktop kopieerde.
- **Invoertools:** Kies bij voorkeur automatisering op applicatieniveau (**Playwright** voor webpagina's, of de eigen scripting-/MCP-interface van een desktopprogramma). Heb je binnen de geneste compositor toch synthetische toetsenbordinvoer nodig, gebruik dan **`wtype`** (een virtuele toetsenbord-CLI voor Wayland gebonden aan `WAYLAND_DISPLAY`) via `agent-desktop run wtype "hello"`. Vermijd **`ydotool`** (een injector op kernelniveau via **`uinput`**, het Linux user-space invoersubsysteem) tenzij in een container, omdat kernel-invoergebeurtenissen de hostcompositor kunnen bereiken.

### Veilig meekijken zonder vensters naar je scherm te trekken

Verplaats het geneste `aquamarine`-venster nooit naar workspace `1–20` om even te kijken. Kies in plaats daarvan een van twee lekvrije opties om mee te kijken:

1. **Losse of periodieke screenshots:** Maak stilzwijgend frames met `agent-desktop shot /tmp/peek.png` en open de PNG in een gewone afbeeldingsviewer op je live bureaublad.
2. **Alleen-lokale VNC-kijkverbinding met `wayvnc`:** Start **`wayvnc`** (een Wayland Virtual Network Computing-server) strikt gebonden aan loopback (`127.0.0.1`) op de kindsocket en verbind daarna met een alleen-lezen VNC-viewer (zoals `wlvncc` of `vncviewer -ViewOnly`):

```bash
# Attach wayvnc strictly to loopback inside the virtual desktop
agent-desktop run wayvnc 127.0.0.1 5910 &

# View from your live desktop without forwarding input or moving the nested window
vncviewer -ViewOnly 127.0.0.1::5910
```

## Probleemoplossing { #troubleshooting }

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| **`grim` blijft hangen tot timeout, of schrijft een lege/zwarte PNG van 0 bytes** | Het geneste `aquamarine`-venster staat op een niet-getoonde workspace waar Wayland beeldopbouw pauzeert, of er is geen `HEADLESS`-uitvoer op de ouder. | Maak een virtuele uitvoer aan op de ouder (`hyprctl output create headless`), bind workspace `22` eraan en verplaats `aquamarine` vlak voor `grim` naar die actieve headless workspace (zoals `agent-desktop shot` doet). |
| **Een GUI-venster ontsnapt naar je fysieke monitor** | Ofwel gebruikt je ouder-Hyprlandconfig verouderde `windowrulev2`-syntaxis op Hyprland 0.45+ (of omgekeerd), ofwel erfde de app `DISPLAY` / `XAUTHORITY` van de host en viel ze terug op host-X11. | Check je Hyprland-versie (`hyprctl version`), stem `windowrule` vs. `windowrulev2` af en start apps altijd via `env -u DISPLAY -u XAUTHORITY` (`agent-desktop run`). |
| **Verouderde socket of lockfile na een crash** | Een vorig `Hyprland`-proces stierf zonder `$RUNTIME/agent-desktop.env` op te ruimen, of een kindproces erfde lock-FD `8`. | Check het PID met `agent-desktop status` (dat oude `.env`-bestanden wist), inspecteer `lsof "$HOME/.local/state/agent-desktop/start.lock"` en zorg dat het opstartcommando `8>&-` sluit. |
| **Toetsenbord- of klembordinvoer van agent raakt de hostdesktop** | Het commando draaide met de `WAYLAND_DISPLAY` of `HYPRLAND_INSTANCE_SIGNATURE` van de ouder, of gebruikte een injector op kernelniveau (`ydotool`) in plaats van een Wayland-tool. | Draai `agent-desktop env` en check dat de kindsocket verschilt van `WAYLAND_DISPLAY` in de oudershell; vervang `ydotool` door Playwright of `agent-desktop run wtype`. |
| **GPU- of CPU-concurrentie tijdens gamen of presenteren** | Geneste desktops delen fysieke CPU-kernen en GPU-**VRAM** (videogeheugen) met voorgrondapps. | Verpak zware browsersuites en achtergrondbuilds in een Linux-**`cgroup`**-bevriezer (control group) zodat ze naar 0% CPU zakken tijdens full-screen games of videogesprekken. Zie [Samenleven met gaming en cgroup-isolatie](../linux/gaming-coexistence-and-x3d.md). |

### End-to-end isolatiecontrole

<!-- check-procedure -->
- **Controle:** Start het virtuele bureaublad met `agent-desktop start`, kopieer er een tekstmarkering in (`agent-desktop run wl-copy "agent-only" && agent-desktop run wl-paste`), neem een screenshot (`agent-desktop shot /tmp/iso-check.png && file /tmp/iso-check.png`) en vergelijk je host-klembord (`wl-paste`) en cursorpositie (`hyprctl cursorpos`) vooraf en achteraf.
- **Verwacht:** `agent-desktop status` meldt `running`, `/tmp/iso-check.png` is een geldige niet-lege PNG, de uitvoer van `wl-paste` op je host is **niet** gelijk aan `agent-only` en het actieve venster en de cursorpositie op je host blijven ongewijzigd.
- **Indien anders:** Vraag vóór het stoppen `agent-desktop env` op. Vergelijk de sockets en controleer of de tekst in de testsessie aankwam. Stop bij twijfel over het scherm of het klembord.

## Kopieerklare prompttemplates

Vervang de tekst tussen `[vierkante haken]` door je eigen paden, commando's of URL's voor je in je codingagent plakt.

### 1. Een virtueel bureaublad opzetten en verifiëren

```text
Zet op deze Linux-machine een geïsoleerd virtueel bureaublad op voor GUI-agentcontroles zodat autonome browsers en desktopapps nooit mijn live scherm, muis, toetsenbord of klembord raken.
1. Detecteer mijn desktopomgeving (Hyprland Wayland, andere Wayland of X11) en kies het bijpassende virtuele scherm (geneste Hyprland op een HEADLESS-uitvoer, weston --backend=headless of Xvfb).
2. Installeer of configureer het hulpscript op [scriptpad, bv. ~/.local/bin/agent-desktop] met subcommando's start, stop, status, env, run en shot, met flock-vergrendeling, controle op levend PID, atomair schrijven van .env en gerichte Xwayland-afbouw (zonder ooit de host-Xwayland te stoppen).
3. Draai een end-to-end isolatiecontrole: bevestig dat er nul fysieke monitoren zichtbaar zijn in het virtuele scherm, check klembord- en cursorisolatie op mijn hostdesktop en maak een geldig niet-leeg PNG-screenshot op [test-screenshotpad, bv. /tmp/agent-check.png].
Rapporteer exact welke bestanden geschreven zijn, de uitvoer van de verificatiecommando's en hoe je dit ongedaan maakt.
```

### 2. Headless UI- en layoutcontrole

```text
Inspecteer de UI voor [app-URL of opstartcommando] zonder mijn live bureaublad, muis, toetsenbord of vensterfocus aan te raken. Draai de controle in een headless browser (voor webapps) of een geïsoleerd virtueel scherm (zoals een geneste virtuele Wayland-monitor of een Xvfb virtuele framebuffer op Linux). Voer deze controles uit: [viewports of acties, bv. desktop 1440x900 en mobiel 390x844, open de instellingenmodal, verzend een leeg formulier]. Bewaar screenshots en console- of foutlogs in [screenshotmap], controleer dat er geen afgeknipte labels, gebroken layouts of onafgevangen fouten zijn en vat samen wat slaagde en wat stuk is met de screenshotpaden. Onthoud dat een virtueel scherm enkel scherminvoer en focus isoleert, geen bestanden of sleutels, dus laad er nooit onbetrouwbare code of persoonlijke accounts in.
```

### 3. Een ontsnapt GUI-venster opsporen

```text
Onderzoek waarom [app of commando] op mijn fysieke monitor verscheen in plaats van binnen het virtuele bureaublad te blijven. Begin in ALLEEN-LEZEN modus voor je configuratie aanpast:
1. Print WAYLAND_DISPLAY, DISPLAY en HYPRLAND_INSTANCE_SIGNATURE van de oudershell naast het env-bestand van het virtuele bureaublad.
2. Controleer of de app terugviel op X11 (overgeërfde DISPLAY of XAUTHORITY) of Wayland-vlaggen negeerde (--ozone-platform=wayland, QT_QPA_PLATFORM=wayland, GDK_BACKEND=wayland).
3. Check de geïnstalleerde Hyprland-versie (`hyprctl version`) tegenover de actieve windowrule-syntaxis in [hyprland-configpad] en lijst eventuele verouderde sockets of achtergebleven lockfiles op.
Stel de minimale fix voor, pas die toe nadat je bevestigt dat geen hostprocessen worden afgesloten en draai de opstart- en screenshotcontrole opnieuw om te bewijzen dat het venster wegblijft van fysieke monitoren.
```

### 4. Responsieve visuele & overloopaudit op 360px/1280px in licht en donker

```text
Draai een visuele audit in een verse headless Chromium (of browser in een geïsoleerd virtueel bureaublad) op [app-URL of lokaal servercommando] voor [te controleren paginaroutes] zonder mijn live bureaublad of focus aan te raken:
1. Maak screenshots van de volledige pagina en het eerste schermdeel op mobiele (360x800 en 390x844) en desktopbreedtes (1280x800 en 1440x900) in ZOWEL licht als donker kleurschema, en bewaar gelabelde PNG-bestanden in [map voor screenshots].
2. Controleer programmatisch bij elk viewport- en themapaar: nul onafgevangen console- of paginafouten, `document.documentElement.scrollWidth <= window.innerWidth` (nul horizontale overloop), nul kapotte afbeeldingen (`naturalWidth > 0`) en geen overlappende of afgeknipte navigatieknoppen of headers.
3. Bekijk elke opgeslagen PNG zelf voordat je rapporteert. Lijst elk gebrek op met exacte route, viewport, thema en minimale CSS-fix, en maak daarna opnieuw screenshots om nul regressies te bewijzen.
```

## Faalwijzen en eerlijke grenzen

- **Alleen isolatie van invoer en focus:** Bestanden, netwerksockets en gebruikerssleutels blijven gedeeld tenzij ze apart worden ingekapseld met `bubblewrap` of een container.
- **GPU en CPU blijven gedeeld:** Zware browsersuites in het virtuele bureaublad verbruiken nog steeds CPU en VRAM; bevries of pauzeer ze tijdens latency-gevoelig werk op de voorgrond.
- **Ontbrekende `HEADLESS`-monitor breekt `grim`:** Zonder virtuele `HEADLESS`-uitvoer op de oudercompositor loopt `grim` vast in een timeout of dwingt hij het geneste venster op een fysiek scherm.
- **Hyprland-syntaxis verandert tussen versies:** Controleer `windowrule` en `hyprctl dispatch`-syntaxis na grote Hyprland-upgrades zodat regels en opruimtraps niet geruisloos niets doen.

## Verder lezen

- [Governing AI Agents, Chapter 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5) `[EN]`: zes echte harde limieten en GUI-agents van je live scherm houden.
- [Veiligheidsgrenzen](boundaries.md): waarom het fysieke live bureaublad een niet-onderhandelbare limiet is.
- [Veilig omgaan met geheimen en exports](secret-hygiene-and-exports.md): OCR-controles op screenshots voordat iets je machine verlaat.
- [Samenleven met gaming en cgroup-isolatie](../linux/gaming-coexistence-and-x3d.md): achtergrond-GUI-taken proper pauzeren.
