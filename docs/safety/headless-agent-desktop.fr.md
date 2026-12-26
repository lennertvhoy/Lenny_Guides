---
title: Un bureau séparé pour votre agent IA
description: Sous Linux, ouvrez un second bureau Hyprland pour que l’agent puisse cliquer et taper sans vous interrompre. Les fichiers, le réseau et les identifiants restent à protéger séparément.
---

# Un bureau séparé pour votre agent IA { #bureau-hyprland-sans-tete-pour-agents-gui }

Si vous changez de fenêtre pendant que l’agent colle du texte, celui-ci risque de finir dans votre messagerie. Avec **Hyprland**, un gestionnaire de fenêtres pour Linux, vous pouvez donner à l’agent un second bureau sur un écran virtuel invisible (`HEADLESS`). Il peut y cliquer, saisir du texte et faire des captures pendant que vous travaillez.

!!! warning "Portée de l'isolation : entrée et focus uniquement"
    Un compositeur Wayland imbriqué isole **l'affichage, le focus de fenêtre, le clavier et les entrées souris**. Il ne place **pas** le système de fichiers, le réseau ni les identifiants dans un bac à sable. Les processus à l'intérieur du bureau enfant tournent toujours sous votre compte utilisateur Linux, à moins d'être conteneurisés séparément (par exemple avec **`bubblewrap`**, un bac à sable Linux non privilégié par espaces de noms, ou un conteneur).

!!! info "Prérequis (Linux / Hyprland)"
    Nécessite Linux exécutant **Hyprland** (`hyprctl`) sous **Wayland** (le protocole d'affichage Linux moderne) avec **`grim`** (outil en ligne de commande de capture d'écran Wayland), **`jq`** (processeur JSON en ligne de commande) et **`flock`** (utilitaire de verrouillage de fichiers de `util-linux`) installés. Pour X11, d'autres compositeurs Wayland, la **CI** (intégration continue), macOS ou Windows, consultez [Alternatives hors Hyprland](#non-hyprland-alternatives-x11-other-wayland-ci-macos-and-windows).

## Alternatives hors Hyprland (X11, autres compositeurs Wayland, CI, macOS et Windows) { #non-hyprland-alternatives-x11-other-wayland-ci-macos-and-windows }

Vous n'avez pas besoin d'Hyprland pour tenir les agents GUI à l'écart de votre écran actif. Adaptez la couche d'isolation aux applications que vous testez et à votre système d'exploitation :

| Environnement / Tâche | Affichage virtuel recommandé | Notes et compromis |
| :--- | :--- | :--- |
| **Interfaces web uniquement (tout OS)** | **Chromium / Playwright** sans tête (`chromium --headless=new`, `playwright test`) | Le plus rapide et sans compositeur. Utilisez-le en priorité dès que la cible est une page web plutôt qu'une application de bureau native. |
| **Bureaux Linux X11 et pipelines CI** | **`Xvfb`** (X Virtual Framebuffer) + **`scrot`** ou ImageMagick **`import`** | Fonctionne dans n'importe quel runner **CI** (intégration continue) sans GPU. Exemple : `Xvfb :99 -screen 0 1920x1080x24 & DISPLAY=:99 your-app & DISPLAY=:99 scrot /tmp/out.png`. |
| **Autres bureaux Linux Wayland (Sway, GNOME, KDE)** | **`weston --backend=headless`** ou **`cage`** avec `WLR_BACKENDS=headless` | **`weston`** (le compositeur Wayland de référence) tourne sans tête sans dépendance à Hyprland ; **`cage`** exécute une seule application GUI dans un compositeur kiosque isolé. |
| **macOS et Windows** | Playwright sans tête, ou un **conteneur** / une **VM** Linux (machine virtuelle) | Ni macOS ni Windows n'expose un affichage virtuel imbriqué léger par session pour les applications de bureau. Exécutez les agents GUI Linux natifs dans Docker/Podman (`Xvfb` ou `weston`) ou dans une VM locale (Lima, UTM ou **WSL2**, Windows Subsystem for Linux 2, avec `Xvfb`) pour laisser la souris et le focus de l'hôte intacts. |

## Problème

Donner à un agent IA un accès direct à votre session Wayland ou **X11** (l'ancien serveur d'affichage Linux) active provoque des collisions immédiates :

- **Guerres de focus et de curseur :** Un agent qui clique sur un bouton de navigateur ou lance `hyprctl` déplace votre curseur pendant que vous tapez dans un éditeur ou un terminal.
- **Fuites accidentelles vers les fenêtres ouvertes :** Un collage mal synchronisé ou un `ctrl+v` atterrit dans votre messagerie active, votre client mail ou votre gestionnaire de mots de passe au lieu du navigateur de test.
- **Captures d'écran figées en arrière-plan :** Déplacer un compositeur imbriqué vers un espace de travail non affiché met en pause le rendu de trames Wayland, bloquant indéfiniment `grim` (l'outil de capture Wayland) dans l'attente d'une image.
- **Faux positifs de sockets périmés :** Vérifier uniquement l'existence d'un fichier socket **IPC** (communication inter-processus) Hyprland renvoie `"running"` après un plantage, ce qui fait échouer silencieusement le lancement de l'agent.

## Ce qui fonctionne vraiment

Lancez une **seconde instance d'Hyprland** imbriquée dans votre session Wayland principale, épinglée sur un espace de travail de sortie virtuelle `HEADLESS` invisible (espaces de travail `21–30`), et ne transmettez que le socket de cette instance enfant aux agents GUI et aux serveurs **MCP** (Model Context Protocol, un standard pour connecter les modèles d'IA à des outils externes).

```mermaid
flowchart TB
    subgraph Live["Session Wayland parente ($PARENT_SOCK)"]
        Phys["Moniteurs physiques (HDMI / DP / eDP)<br/>Espaces de travail 1-20 : travail humain uniquement"]
        Headless["Sortie virtuelle HEADLESS<br/>Espaces de travail 21-30 (Invisible)"]
    end

    subgraph Child["Hyprland imbriqué de l'agent ($CHILD_SOCK)"]
        Win["Fenêtre du compositeur imbriqué<br/>(class : aquamarine, épinglée sur ws 22)"]
        Apps["Navigateur / Apps GUI de l'agent<br/>(Curseur, clavier et Xwayland isolés)"]
    end

    Phys -. "Zéro entrée ni focus de l'agent" .-> Apps
    Headless -->|"Héberge la surface cachée"| Win
    Win --> Apps
```

### Pourquoi cette architecture tient la route

1. **Isolation stricte de l'environnement au lancement :** Démarrez l'`Hyprland` enfant avec `env -u DISPLAY -u XAUTHORITY -u HYPRLAND_INSTANCE_SIGNATURE` en ne passant que le `${WAYLAND_DISPLAY}` courant du parent comme transport de rendu. L'enfant alloue son propre socket Wayland (découvert via `hyprctl instances -j`) et son propre `HYPRLAND_INSTANCE_SIGNATURE`, et les agents ne reçoivent *que* ces variables enfants.
2. **Démarrage sérialisé (`flock`) + vérification du PID :** Des lancements concurrents d'agents créent des compositeurs en double si le démarrage ne tient pas un fichier verrou `flock`. Les contrôles d'état interrogent `hyprctl instances -j` et vérifient avec `ps -o comm=` que le **PID** (identifiant de processus) correspond à un processus `Hyprland` vivant plutôt que de se fier à un fichier socket résiduel.
3. **Contrôles de frontière après démarrage :** Juste après le démarrage, vérifiez que la fenêtre **`aquamarine`** imbriquée (la classe de fenêtre du moteur de rendu d'Hyprland en mode imbriqué) se trouve bien sur un espace de travail `21–30` et que le compositeur enfant signale **zéro** moniteur physique (`HDMI`, `DP`, `eDP`). Interrompez l'exécution si l'un des deux contrôles échoue.
4. **Arrêt ciblé du `Xwayland` enfant :** À la fermeture, terminez uniquement le fils direct **`Xwayland`** (la passerelle de compatibilité qui exécute les applications X11 dans Wayland) du compositeur imbriqué (`pgrep -P "$hypr_pid" -x Xwayland`) avant de fermer Hyprland, afin que le serveur Xwayland `:0` du bureau hôte reste intact.
5. **Capture d'écran sur espace de travail caché :** Wayland met en pause le rendu sur les espaces de travail non affichés, ce qui bloque `grim`. Déplacez la fenêtre `aquamarine` imbriquée vers l'espace de travail `HEADLESS` virtuel actif du parent (toujours invisible sur tous les écrans physiques), lancez `timeout 15 grim -t png`, puis restaurez l'espace de travail, le focus et le curseur dans un gestionnaire `trap ... EXIT INT TERM`.

## Configuration et commandes

Testez dans une session dédiée. Le script déplace une fenêtre du bureau parent et peut rétablir son pointeur et son focus. Ne l’utilisez pas pendant le travail d’une autre personne. Les fichiers, les identifiants et le réseau restent partagés. Installez `wl-clipboard` et utilisez du texte fictif des deux côtés.

### 1. Configuration minimale du compositeur imbriqué

Enregistrez une configuration dédiée dans `~/.config/agent-desktop/hyprland.conf` :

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

### 2. Sortie virtuelle et règle de fenêtre sur le compositeur parent

Créez une sortie sans tête sur votre session Hyprland parente (`hyprctl output create headless`), puis inspectez le nom assigné (`hyprctl monitors -j | jq -r '.[].name'`, typiquement `HEADLESS-1` ou `HEADLESS-2`). Associez l'espace de travail `22` à cette sortie et épinglez toute fenêtre `aquamarine` imbriquée hors des écrans physiques (*note : Hyprland 0.45+ utilise `windowrule` avec `match:class` ; les versions antérieures utilisaient `windowrulev2 = workspace 22 silent, class:^(aquamarine)$`*) :

```ini
# Virtual headless output (replace HEADLESS-1 with the name from `hyprctl output create headless`)
monitor = HEADLESS-1, 1920x1080@60, 9999x0, 1
workspace = 22, monitor:HEADLESS-1, persistent:true

# Keep nested agent compositor windows off physical workspaces (Hyprland 0.45+ syntax)
windowrule = workspace 22 silent, match:class ^(aquamarine)$
```

### 3. Démarrage sûr, vérification du PID et capture sur espace de travail caché

Ces extraits illustrent le démarrage avec une seule instance imbriquée. Utilisez le script complet ci-dessous pour l’exercice. Vérifiez d’abord la version de Hyprland et sa syntaxe.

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

Capture d'écran sur espace de travail caché avec découverte dynamique des variables et restauration par `trap` :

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

### 4. Isoler les démons d'agent en arrière-plan avec systemd

Pour un ouvrier en arrière-plan ou un serveur MCP qui pilote un navigateur, transmettez le socket Wayland enfant découvert (ou un `EnvironmentFile` écrit par votre script de démarrage) et supprimez `DISPLAY` dans `~/.config/systemd/user/<agent-service>.service.d/headless.conf` :

```ini
[Service]
UnsetEnvironment=DISPLAY XAUTHORITY
EnvironmentFile=%t/agent-desktop.env
# Example contents written by startup script: WAYLAND_DISPLAY=<child-socket>
```

### 5. Vérifier le ciblage de l'affichage avant de confier la session à un agent { #display }

<!-- check-procedure -->
- **Vérification:** Exécutez `HYPRLAND_INSTANCE_SIGNATURE="$CHILD_SIG" hyprctl monitors | grep '^Monitor'` et `HYPRLAND_INSTANCE_SIGNATURE="$PARENT_SIG" hyprctl clients | grep -A4 'class: aquamarine'`, puis capturez une image de test avec `WAYLAND_DISPLAY="$CHILD_SOCK" XDG_RUNTIME_DIR="$RUNTIME" timeout 15 grim -t png /tmp/agent-check.png && file /tmp/agent-check.png`.
- **Attendu:** Le compositeur enfant n'affiche que sa sortie virtuelle imbriquée (aucun `HDMI`, `DP` ou `eDP`), le parent place `aquamarine` sur un espace de travail `21–30`, et `grim` écrit un PNG valide sans déplacer votre curseur ni faire clignoter un moniteur physique.
- **Si différent:** Arrêtez l'instance enfant, confirmez que `WAYLAND_DISPLAY` et `HYPRLAND_INSTANCE_SIGNATURE` ne fuitent pas depuis le shell parent, et vérifiez que votre `windowrule` parente correspond à la syntaxe de votre version d'Hyprland.

### 6. Script utilitaire complet de bureau virtuel (`agent-desktop`)

Plutôt que de relier les sockets à la main à chaque session, enregistrez ce wrapper autonome dans `~/.local/bin/agent-desktop` et rendez-le exécutable (`chmod +x ~/.local/bin/agent-desktop`). Il fournit `start`, `stop`, `status`, `run <cmd...>`, `shot [file]` et `env` avec verrouillage sérialisé (`flock`), vérification de PID actif, écriture atomique du fichier `.env`, arrêt ciblé de `Xwayland` et capture `grim` sur espace caché.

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

## Piloter les applications et observer le bureau virtuel sans fuite

Une fois l'utilitaire lancé, chaque processus graphique démarré dans le bureau virtuel a besoin d'un environnement propre pour se lier au socket Wayland enfant plutôt que de s'échapper vers votre session X11 ou Wayland parente.

### Lancer proprement les navigateurs et bibliothèques graphiques

Supprimez `DISPLAY` et `XAUTHORITY` chaque fois que vous lancez une application, et forcez les moteurs Wayland pour **Chromium**, **GTK** (GIMP Toolkit, utilisé par de nombreuses applications Linux) et **Qt** (une boîte à outils GUI multiplateforme utilisée par des applications comme Krita) :

```bash
# Headed Chromium or Playwright inside the virtual desktop (useful for visual layout and WebGL checks)
agent-desktop run chromium --ozone-platform=wayland --user-data-dir=/tmp/agent-chrome http://localhost:3000

# Playwright test runner executing a real headed browser off-screen
agent-desktop run npx playwright test --headed

# Desktop painting app (Krita) or any Qt/GTK GUI app
agent-desktop run krita /tmp/test-canvas.kra
```

Si une application exige X11 et ne possède pas de moteur Wayland, laissez-la parler uniquement au serveur `Xwayland` propre au compositeur enfant (découvrable dans l'enfant via `agent-desktop run env | grep '^DISPLAY='`), jamais au `:0` de l'hôte.

### Presse-papiers et automatisation d'entrées isolés

- **Presse-papiers (`wl-clipboard`) :** Exécutez `wl-copy` et `wl-paste` via `agent-desktop run` (ou avec `WAYLAND_DISPLAY="$CHILD_SOCK"`). Comme chaque compositeur Wayland maintient son propre presse-papiers par siège, un agent qui copie du texte dans le bureau virtuel n'écrase jamais ce que vous avez copié sur votre bureau actif.
- **Outils d'entrée :** Préférez l'automatisation au niveau applicatif (**Playwright** pour les pages web, ou l'interface de script / MCP propre à l'application pour les logiciels de bureau). Lorsque vous avez besoin d'entrées clavier synthétiques dans le compositeur imbriqué, utilisez **`wtype`** (un outil CLI de clavier virtuel Wayland cantonné à `WAYLAND_DISPLAY`) via `agent-desktop run wtype "hello"`. Évitez **`ydotool`** (un injecteur de périphérique noyau **`uinput`**, le sous-système d'entrée en espace utilisateur de Linux) sauf s'il est conteneurisé, car les événements d'entrée noyau peuvent atteindre le compositeur hôte.

### Observer sans ramener les fenêtres sur votre écran

Ne déplacez jamais la fenêtre `aquamarine` imbriquée sur un espace de travail `1–20` juste pour la regarder. Choisissez plutôt l'une de ces deux options d'observation sans fuite :

1. **Captures à la demande ou périodiques :** Prenez des captures silencieusement avec `agent-desktop shot /tmp/peek.png` et ouvrez le PNG dans une visionneuse d'images normale sur votre bureau actif.
2. **Aperçu VNC strictement local avec `wayvnc` :** Lancez **`wayvnc`** (un serveur VNC pour Wayland) lié strictement sur la boucle locale (`127.0.0.1`) face au socket enfant, puis connectez un client VNC en lecture seule (comme `wlvncc` ou `vncviewer -ViewOnly`) :

```bash
# Attach wayvnc strictly to loopback inside the virtual desktop
agent-desktop run wayvnc 127.0.0.1 5910 &

# View from your live desktop without forwarding input or moving the nested window
vncviewer -ViewOnly 127.0.0.1::5910
```

## Dépannage { #troubleshooting }

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| **`grim` bloque jusqu'au timeout ou écrit un PNG de 0 octet / noir** | La fenêtre `aquamarine` imbriquée se trouve sur un espace de travail non affiché où Wayland met en pause l'envoi d'images, ou aucune sortie parente `HEADLESS` n'existe. | Créez une sortie virtuelle parente (`hyprctl output create headless`), associez l'espace de travail `22` dessus et déplacez `aquamarine` sur cet espace actif sans tête juste avant d'appeler `grim` (comme le fait `agent-desktop shot`). |
| **Une fenêtre GUI s'échappe sur votre moniteur physique** | Soit votre configuration Hyprland parente utilise une ancienne syntaxe `windowrulev2` sous Hyprland 0.45+ (ou inversement), soit l'application a hérité de `DISPLAY` / `XAUTHORITY` de l'hôte et a basculé sur le X11 hôte. | Vérifiez votre version d'Hyprland (`hyprctl version`), alignez la syntaxe `windowrule` / `windowrulev2` et lancez toujours les applications via `env -u DISPLAY -u XAUTHORITY` (`agent-desktop run`). |
| **Socket ou fichier verrou périmé après un plantage** | Un processus `Hyprland` précédent s'est arrêté sans nettoyer `$RUNTIME/agent-desktop.env`, ou un processus fils a hérité du descripteur verrou `8`. | Vérifiez le PID avec `agent-desktop status` (qui supprime les fichiers `.env` périmés), inspectez `lsof "$HOME/.local/state/agent-desktop/start.lock"`, et assurez-vous que la commande de lancement ferme `8>&-`. |
| **Les frappes clavier ou le presse-papiers de l'agent touchent le bureau hôte** | La commande a tourné avec le `WAYLAND_DISPLAY` ou le `HYPRLAND_INSTANCE_SIGNATURE` du parent, ou a appelé un injecteur noyau (`ydotool`) au lieu d'un outil cantonné à Wayland. | Exécutez `agent-desktop env` et confirmez que le socket enfant diffère du `WAYLAND_DISPLAY` du shell parent ; remplacez `ydotool` par Playwright ou `agent-desktop run wtype`. |
| **Contention GPU ou CPU pendant le jeu ou une présentation** | Les bureaux imbriqués partagent les cœurs CPU physiques et la **VRAM** (mémoire vidéo GPU) avec les applications de premier plan. | Encapsulez les suites navigateur lourdes et les builds d'arrière-plan dans un gel par **`cgroup`** Linux (groupe de contrôle) afin qu'ils retombent à 0% de CPU pendant les jeux plein écran ou appels vidéo. Voir [Cohabitation avec le jeu et isolation par cgroups](../linux/gaming-coexistence-and-x3d.md). |

### Vérification d'isolation de bout en bout

<!-- check-procedure -->
- **Vérification:** Démarrez le bureau virtuel avec `agent-desktop start`, copiez un marqueur à l'intérieur (`agent-desktop run wl-copy "agent-only" && agent-desktop run wl-paste`), prenez une capture d'écran (`agent-desktop shot /tmp/iso-check.png && file /tmp/iso-check.png`), puis comparez votre presse-papiers hôte (`wl-paste`) et la position de votre curseur (`hyprctl cursorpos`) avant et après.
- **Attendu:** `agent-desktop status` indique `running`, `/tmp/iso-check.png` est un PNG valide non vide, la sortie de votre `wl-paste` hôte n'est **pas** égale à `agent-only`, et votre fenêtre active ainsi que la position de votre curseur sur l'hôte restent inchangées.
- **Si différent:** Relevez `agent-desktop env` avant l’arrêt. Comparez les sockets et vérifiez que le texte est arrivé dans la session de test. Arrêtez au moindre doute sur l’affichage ou le presse-papiers.

## Modèles de prompts prêts à copier { #copy-paste-prompt-templates }

Remplacez le texte entre `[crochets]` par vos propres chemins, commandes ou URL avant de coller dans votre agent de codage.

### 1. Installer et vérifier un bureau virtuel

```text
Set up an isolated virtual desktop for GUI agent checks on this Linux machine so autonomous browsers and desktop apps never touch my live screen, mouse, keyboard, or clipboard.
1. Detect my desktop environment (Hyprland Wayland, other Wayland, or X11) and choose the matching virtual display (nested Hyprland on a HEADLESS output, weston --backend=headless, or Xvfb).
2. Install or configure the helper script at [script path, e.g., ~/.local/bin/agent-desktop] with start, stop, status, env, run, and shot subcommands, using flock locking, live PID checks, atomic .env writes, and scoped Xwayland teardown (never killing the host Xwayland).
3. Run an end-to-end isolation check: verify zero physical monitors are exposed inside the virtual display, confirm clipboard and cursor isolation on my host desktop, and capture a valid non-empty PNG screenshot to [test screenshot path, e.g., /tmp/agent-check.png].
Report the exact files written, verification command outputs, and undo steps.
```

### 2. Contrôle d'interface et de mise en page sans tête

```text
Inspect the UI for [app URL or launch command] without touching my live desktop, mouse, keyboard, or window focus. Run the check inside a headless browser (for web apps) or an isolated virtual display (such as a nested Wayland virtual monitor or an Xvfb virtual framebuffer on Linux). Perform these checks: [viewports or actions, e.g., desktop 1440x900 and mobile 390x844, open the settings modal, submit an empty form]. Save screenshots and console or error logs to [screenshot folder], verify there are no clipped labels, broken layouts, or uncaught errors, and summarize what passed and what broke with screenshot paths. Remember that a virtual display isolates screen input and focus, not files or credentials, so never load untrusted code or personal accounts inside it.
```

### 3. Diagnostiquer une fenêtre GUI échappée

```text
Investigate why [app or command] escaped onto my physical monitor instead of staying inside the virtual desktop. Start in READ-ONLY mode before changing config:
1. Print the parent shell's WAYLAND_DISPLAY, DISPLAY, and HYPRLAND_INSTANCE_SIGNATURE alongside the virtual desktop's env file.
2. Check whether the app fell back to X11 (inherited DISPLAY or XAUTHORITY) or ignored Wayland flags (--ozone-platform=wayland, QT_QPA_PLATFORM=wayland, GDK_BACKEND=wayland).
3. Check the installed Hyprland version (`hyprctl version`) against the active windowrule syntax in [hyprland config path] and list any stale sockets or leftover lockfiles.
Propose the minimal fix, apply it after confirming no host processes will be killed, and re-run the launch + screenshot check to prove the window stays off physical monitors.
```

### 4. Audit visuel et de débordement responsive 360px/1280px Clair+Sombre

```text
Run a fresh-context headless Chromium (or isolated virtual-desktop browser) visual audit of [app URL or local server command] across [page routes to check] without touching my live desktop or focus:
1. Capture full-page and above-the-fold PNG screenshots at mobile (360x800 and 390x844) and desktop (1280x800 and 1440x900) widths in BOTH light and dark color schemes, saving labeled files to [screenshot output folder].
2. Assert programmatically on every viewport/theme pair: zero uncaught console or page errors, `document.documentElement.scrollWidth <= window.innerWidth` (zero horizontal overflow), zero broken images (`naturalWidth > 0`), and no overlapping or clipped navigation pills or headers.
3. Visually inspect every saved PNG yourself before reporting. List each defect with exact route, viewport, theme, and minimal CSS fix, then re-capture to prove zero regressions.
```

## Modes d'échec et limites réelles

- **Isolation de l'entrée et du focus uniquement :** Les fichiers, sockets réseau et identifiants utilisateur restent partagés sauf s'ils sont encapsulés dans `bubblewrap` ou un conteneur.
- **GPU et CPU restent partagés :** Les suites navigateur lourdes dans le bureau imbriqué consomment encore du CPU et de la VRAM ; gelez-les ou mettez-les en pause pendant un travail de premier plan sensible à la latence.
- **L'absence de moniteur `HEADLESS` casse `grim` :** Sans sortie virtuelle `HEADLESS` sur le compositeur parent, `grim` expire ou force la fenêtre imbriquée sur un moniteur physique.
- **La syntaxe d'Hyprland évolue au fil des versions :** Contrôlez `windowrule` et `hyprctl dispatch` après toute mise à jour majeure d'Hyprland afin que vos règles et pièges de nettoyage ne deviennent pas silencieux.

## Pour aller plus loin

- [Governing AI Agents, Chapitre 5](https://lennertvhoy.github.io/governing-ai-agents/#ch5) [EN] : six vraies limites strictes et garder les agents GUI hors de votre écran actif.
- [Limites de sécurité](boundaries.md) : pourquoi le bureau physique actif est une limite non négociable.
- [Hygiène des secrets et exports](secret-hygiene-and-exports.md) : contrôles OCR (reconnaissance optique de caractères) sur les captures d'écran avant que quoi que ce soit ne quitte votre machine.
- [Cohabitation avec le jeu et isolation par cgroups](../linux/gaming-coexistence-and-x3d.md) : mettre en pause proprement les charges graphiques d'arrière-plan.
