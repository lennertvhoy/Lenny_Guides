---
title: Fusions Git parallèles, quarantaine sûre et journaux de plantage
description: Fusionner les branches parallèles d'agents dans le store d'objets Git avec sécurité compare-and-swap, mettre en quarantaine les scripts intacts depuis 30 jours avec fils-pièges auto-restaurateurs et capturer les journaux OOM et de plantage.
---

# Fusions Git parallèles, quarantaine sûre et journaux de plantage

Gardez votre arborescence de travail Git active propre pendant que plusieurs agents IA livrent du code en parallèle, élaguez les vieux scripts et images de conteneurs sans casser des tâches oubliées et journalisez les arrêts système silencieux pour que les pannes en arrière-plan laissent une trace claire.

!!! info "Périmètre et prérequis"
    - **Scripts de fusion Git et de quarantaine :** Git 2.38+ (requis pour `git merge-tree --write-tree`), Bash 4+ et Python 3.11+ avec SQLite. Fonctionne sous Linux, macOS et Windows via WSL (Windows Subsystem for Linux).
    - **Note Bash sur macOS :** macOS embarque Bash 3.2, qui ne dispose pas de `mapfile`. Installez Bash 4+ via Homebrew (`brew install bash`) et assurez-vous que `/opt/homebrew/bin` (ou `/usr/local/bin` sur Mac Intel) précède `/bin` dans `PATH` pour que `#!/usr/bin/env bash` l'utilise.
    - **Quarantaine de conteneurs :** CLI Docker ou Podman optionnelle (Command-Line Interface).
    - **Journaux de plantage système et OOM (Out-Of-Memory, manque de mémoire) :** Linux avec `systemd` (`journalctl`, `coredumpctl`, `systemd-oomd` optionnel) et journalisation optionnelle de bureau Wayland/X11.

## Garder la télémétrie des démons hors de Git

Avant de lancer des agents de code en parallèle, sortez toute la télémétrie opérationnelle (battements de cœur, journaux d'exécution, métriques de temps et état des files) de vos dépôts Git vers une base SQLite privée à l'utilisateur telle que `~/.local/state/agent-ops/telemetry.db` (`chmod 0600`, soit lecture/écriture uniquement pour le propriétaire, en mode WAL ou Write-Ahead Logging).

Lorsque des démons d'arrière-plan ajoutent des lignes d'état à des fichiers Markdown ou JSON suivis dans un dépôt, chaque worker se heurte à des arborescences de travail sales, à des échecs de rebase (rejouer des commits sur un commit de base plus récent) et à des conflits de fusion absurdes sur des horodatages. Réservez Git au code source, à la documentation et aux commits volontaires d'humains ou d'agents vérifiés.

## Fusions dans le store d'objets avec compare-and-swap { #object-store-merge }

### Pourquoi les fusions sur l'arborescence active cassent les workflows parallèles

Exécuter `git checkout main && git merge worker-branch` dans votre checkout principal échoue dès que deux agents terminent de manière rapprochée ou que vous avez des modifications non validées ouvertes dans votre éditeur. Pire encore, une fusion Git à 3 voies purement textuelle peut sortir avec le code `0` tout en introduisant un **conflit sémantique** : par exemple, le Worker A change `retry_delay(value)` de secondes en millisecondes pendant que le Worker B ajoute un nouvel appelant `retry_delay(30)` qui suppose des secondes. Git fusionne les deux fichiers proprement, et la production casse en silence.

### Ce qui fonctionne en pratique

Calculez la fusion à l'intérieur de la base d'objets Git sans toucher à votre arborescence de travail, exécutez votre vraie suite de tests dans un **worktree** temporaire détaché (un répertoire de travail extrait séparément partageant le même store d'objets Git, positionné directement sur un hash de commit plutôt que sur une branche nommée), et n'avancez `refs/heads/main` que par une mise à jour atomique **CAS** (Compare-And-Swap) afin qu'une fusion concurrente ne soit jamais écrasée. Dans le schéma ci-dessous, un **SHA** est l'empreinte cryptographique identifiant un objet Git, et **HEAD** est le pointeur de Git vers le commit actif ou la pointe de branche.

```mermaid
flowchart LR
    A["Lire OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(store d'objets pur, 0 édition locale)"]
    B --> C["git commit-tree<br/>(SHA du commit candidat)"]
    C --> D["Worktree temp détaché<br/>(exécuter les vrais tests unitaires/intégration)"]
    D -->|"Tests réussis"| E["git update-ref --stdin<br/>(CAS : OLD_SHA attendu)"]
    D -->|"Tests échoués"| F["Abandonner & supprimer le worktree temp<br/>(main intacte)"]
    E -->|"OLD_SHA a bougé"| G["Conflit CAS : réessayer sur le nouveau HEAD"]
```

Créez d'abord `~/.local/bin` (`mkdir -p ~/.local/bin`), enregistrez ce script sous `~/.local/bin/merge-branch-cas.sh`, et rendez-le exécutable (`chmod +x ~/.local/bin/merge-branch-cas.sh`) :

```bash
#!/usr/bin/env bash
# Usage: ~/.local/bin/merge-branch-cas.sh <worker-branch> [target-branch] [test-command]
set -euo pipefail

WORKER_BRANCH="${1:?Usage: merge-branch-cas.sh <worker-branch> [target-branch] [test-command]}"
TARGET_BRANCH="${2:-main}"
TEST_CMD="${3:-pytest -q}"
TARGET_REF="refs/heads/${TARGET_BRANCH}"

OLD_SHA="$(git rev-parse --verify "${TARGET_REF}")"
WORKER_SHA="$(git rev-parse --verify "${WORKER_BRANCH}")"

if git merge-base --is-ancestor "${WORKER_SHA}" "${OLD_SHA}"; then
  echo "SKIP: ${WORKER_BRANCH} (${WORKER_SHA:0:8}) is already merged into ${TARGET_BRANCH} (${OLD_SHA:0:8})"
  exit 0
fi

echo "==> Computing object-store merge: ${WORKER_BRANCH} (${WORKER_SHA:0:8}) -> ${TARGET_BRANCH} (${OLD_SHA:0:8})"
# Requires Git 2.38+: exits non-zero on textual merge conflicts without touching the working tree
TREE_SHA="$(git merge-tree --write-tree --no-messages "${OLD_SHA}" "${WORKER_SHA}")"

CANDIDATE_SHA="$(
  git commit-tree "${TREE_SHA}" \
    -p "${OLD_SHA}" \
    -p "${WORKER_SHA}" \
    -m "Merge ${WORKER_BRANCH} into ${TARGET_BRANCH} (verified object-store CAS)"
)"

TMP_WT="$(mktemp -d "${TMPDIR:-/tmp}/git-verify-XXXXXX")"
cleanup() {
  git worktree remove --force "${TMP_WT}" >/dev/null 2>&1 || rm -rf "${TMP_WT}"
  git worktree prune >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "==> Checking out candidate ${CANDIDATE_SHA:0:8} into detached worktree ${TMP_WT}"
git worktree add --detach --quiet "${TMP_WT}" "${CANDIDATE_SHA}"

echo "==> Running semantic verification: ${TEST_CMD}"
(
  cd "${TMP_WT}"
  bash -lc "${TEST_CMD}"
)

echo "==> Advancing ${TARGET_REF} atomically (CAS expected ${OLD_SHA:0:8})"
printf 'update %s %s %s\n' "${TARGET_REF}" "${CANDIDATE_SHA}" "${OLD_SHA}" | git update-ref --stdin

echo "OK: ${TARGET_BRANCH} updated to ${CANDIDATE_SHA:0:8}"
```

!!! tip "Synchroniser votre branche courante après une mise à jour CAS"
    `git update-ref` déplace `refs/heads/main` sans modifier votre arborescence de travail ni votre index. Si votre checkout interactif est actuellement sur `main`, `git status` affichera des annulations indexées des commits fusionnés tant que vous n'aurez pas synchronisé. Le schéma le plus propre consiste à garder le travail interactif sur des branches de fonctionnalités et à récupérer les mises à jour avec `git merge --ff-only main` (`--ff-only` signifie avance rapide uniquement, refusant de créer un commit de fusion). Si vous restez sur un `main` propre, synchronisez votre arborescence de travail avec `git reset --keep HEAD`.

<!-- check-procedure -->
- **Vérification :** Créez un dépôt de test jetable (`git init -b main`), validez un fichier de base, créez une branche avec un test unitaire et exécutez `~/.local/bin/merge-branch-cas.sh <branch> main "python3 -m unittest"` ; testez ensuite la sécurité CAS en fournissant manuellement un `OLD_SHA` périmé à `printf 'update refs/heads/main %s %s\n' "$NEW" "$STALE" | git update-ref --stdin`.
- **Attendu :** L'exécution valide fait avancer `refs/heads/main` tout en laissant intact un fichier non suivi dans l'arborescence de travail principale, et la commande au SHA périmé échoue avec `fatal: update_ref failed` sans modifier `main`.
- **Si différent :** Vérifiez que `git --version` est au moins `2.38` (`git merge-tree --write-tree` n'existait pas avant), et vérifiez que la commande de test s'exécute bien dans le worktree détaché au lieu de coder en dur le chemin du dépôt parent.

## Quarantaine sûre de 14 jours (pour scripts intacts depuis 30 jours) et cartes de dépendances à la demande { #quarantine-cleanup }

Supprimer d'anciens scripts utilitaires ou lancer `docker system prune -a` paraît propre jusqu'au jour où un script mensuel de facturation, un hook de sauvegarde ou une image de base rare casse des semaines plus tard. Remplacez les suppressions aveugles par une quarantaine réversible.

### 1. Générer à la demande une carte de dépendances sans consommation RAM permanente

Avant de mettre quoi que ce soit en quarantaine, construisez une carte statique de références à la demande (zéro démon en arrière-plan, `0 Mo` de RAM une fois fermée) afin de voir quelles tâches cron, unités `systemd`, hooks Git ou scripts appellent un script donné. Enregistrez ce script sous `~/.local/bin/script-deps-map.py` et lancez `chmod +x ~/.local/bin/script-deps-map.py` :

```python
#!/usr/bin/env python3
"""Generate an on-demand JSON dependency map for scripts in ~/.local/bin."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

BIN_DIR = Path("~/.local/bin").expanduser()
SCAN_ROOTS = [
    BIN_DIR,
    Path("~/.config/systemd/user").expanduser(),
    Path("~/Projects").expanduser(),
]
OUT_PATH = Path("~/.local/state/script-quarantine/deps.json").expanduser()


def read_crontab() -> str:
    try:
        return subprocess.check_output(["crontab", "-l"], stderr=subprocess.DEVNULL, text=True)
    except (subprocess.SubprocessError, OSError):
        return ""


def main() -> int:
    if not BIN_DIR.is_dir():
        print(f"Directory not found: {BIN_DIR}")
        return 0
    scripts = sorted(p.name for p in BIN_DIR.iterdir() if p.is_file() and not p.name.startswith("."))
    refs: dict[str, list[str]] = {name: [] for name in scripts}

    cron_text = read_crontab()
    for name in scripts:
        if name in cron_text:
            refs[name].append("crontab")

    for root in SCAN_ROOTS:
        if not root.exists():
            continue
        for path in root.rglob("*"):
            if any(part in {".git", "node_modules", ".venv"} for part in path.parts):
                continue
            try:
                if not path.is_file() or path.stat().st_size > 200_000:
                    continue
                text = path.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            for name in scripts:
                if path.name != name and name in text:
                    refs[name].append(str(path))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(refs, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    unused = [k for k, v in refs.items() if not v]
    print(f"Wrote {OUT_PATH} ({len(scripts)} scripts scanned, {len(unused)} unreferenced)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

### 2. Quarantaine des scripts intacts depuis 30 jours avec fil-piège auto-restaurateur de 14 jours

Au lieu de supprimer des scripts non référencés dont `mtime` (dernière date de modification) et `atime` (dernier accès) datent tous deux de plus de 30 jours, déplacez chaque candidat dans un répertoire de quarantaine daté et laissez un **bouchon fil-piège** exécutable à sa place pendant 14 jours. Si une tâche inconnue appelle le script pendant ces 14 jours, le bouchon journalise le `PPID` de l'appelant (Parent Process ID, le `PID` ou identifiant du processus qui l'a invoqué), restaure le fichier d'origine de façon atomique et l'exécute de manière transparente avec tous ses arguments initiaux. Gardez `Q_ROOT` sur le même système de fichiers que `BIN_DIR` afin que `mv` effectue un renommage atomique plutôt qu'une copie entre systèmes de fichiers.

Enregistrez ceci sous `~/.local/bin/quarantine-scripts.sh` et lancez `chmod +x ~/.local/bin/quarantine-scripts.sh` :

```bash
#!/usr/bin/env bash
# Usage: ~/.local/bin/quarantine-scripts.sh <bin-dir> [days-untouched]
set -euo pipefail

BIN_DIR="${1:-$HOME/.local/bin}"
DAYS="${2:-30}"
Q_ROOT="${HOME}/.local/state/script-quarantine"
STAMP="$(date -u +%Y-%m-%d)"
Q_DIR="${Q_ROOT}/${STAMP}"
LOG_FILE="${Q_ROOT}/tripwire.log"

[[ -d "${BIN_DIR}" ]] || exit 0
mkdir -p "${Q_DIR}"

# Find regular owner-executable files untouched (mtime & atime) for > DAYS, skipping existing stubs
while IFS= read -r -d '' script; do
  if grep -q 'QUARANTINE_TRIPWIRE_STUB' "${script}" 2>/dev/null; then
    continue
  fi
  base="$(basename "${script}")"
  archived="${Q_DIR}/${base}"
  mv "${script}" "${archived}"

  cat > "${script}" <<EOF
#!/usr/bin/env bash
# QUARANTINE_TRIPWIRE_STUB (quarantined ${STAMP}; safe to purge after 14 days)
set -euo pipefail
printf '%s RESTORED %s caller_ppid=%s args=%s\n' "\$(date -u +%FT%TZ)" "${base}" "\$PPID" "\$*" >> "${LOG_FILE}"
if [[ -e "${archived}" ]]; then
  mv -f "${archived}" "${script}"
fi
chmod +x "${script}"
exec "${script}" "\$@"
EOF
  chmod +x "${script}"
  echo "Quarantined ${base} -> ${archived} (14-day auto-restoring stub installed)"
done < <(find "${BIN_DIR}" -maxdepth 1 -type f -perm -100 -mtime +"${DAYS}" -atime +"${DAYS}" -print0)
```

Après 14 jours, examinez `${Q_ROOT}/tripwire.log`. Tout bouchon qui ne s'est jamais déclenché peut être supprimé avec sa copie archivée :

```bash
# Preview stubs older than 14 days before deleting
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 -exec grep -l 'QUARANTINE_TRIPWIRE_STUB' {} +
```

### 3. Quarantaine de 14 jours des images de conteneurs (jamais `prune -a`)

Lancer `docker system prune -a` ou `podman system prune -a` efface chaque image qui n'est pas attachée à un conteneur actuellement en cours d'exécution, y compris les caches de build **CI** (intégration continue) et les images de repli hors ligne. À la place, consignez les images inutilisées et ne supprimez que celles qui restent inutilisées pendant 14 jours complets. Enregistrez ceci sous `~/.local/bin/quarantine-images.sh` et lancez `chmod +x ~/.local/bin/quarantine-images.sh` :

```bash
#!/usr/bin/env bash
# Works with docker or podman: CONTAINER_CLI=podman ~/.local/bin/quarantine-images.sh
set -euo pipefail

CLI="${CONTAINER_CLI:-docker}"
STATE_DIR="${HOME}/.local/state/image-quarantine"
LEDGER="${STATE_DIR}/unused-since.tsv"
GRACE_SEC=$((14 * 86400))
NOW="$(date +%s)"
mkdir -p "${STATE_DIR}"
touch "${LEDGER}"

# Resolve every image referenced by any container (running or stopped) to its full image ID
mapfile -t IN_USE_IDS < <(
  "${CLI}" ps -a --format '{{.Image}}' | sort -u | while IFS= read -r img; do
    [[ -z "${img}" ]] && continue
    "${CLI}" image inspect --format '{{.Id}}' "${img}" 2>/dev/null || echo "${img}"
  done | sort -u
)
in_use() {
  local target_id="$1"
  for img_id in "${IN_USE_IDS[@]}"; do
    [[ "${img_id}" == "${target_id}" ]] && return 0
  done
  return 1
}

TMP="$(mktemp "${STATE_DIR}/ledger.XXXXXX")"
trap 'rm -f "${TMP}"' EXIT
while IFS=$'\t' read -r ref id; do
  [[ -z "${id}" ]] && continue
  if in_use "${id}"; then
    continue
  fi
  first_seen="$(awk -F'\t' -v k="${id}" '$1==k {print $2; exit}' "${LEDGER}")"
  if [[ -z "${first_seen}" ]]; then
    printf '%s\t%s\t%s\n' "${id}" "${NOW}" "${ref}" >> "${TMP}"
    echo "QUARANTINE_START: ${ref} (${id})"
  elif (( NOW - first_seen >= GRACE_SEC )); then
    echo "EXPIRED (>14d unused): ${ref} (${id}) -> run '${CLI} rmi ${id}' to delete"
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
  else
    days_left=$(( (GRACE_SEC - (NOW - first_seen)) / 86400 ))
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
    echo "KEEP (${days_left}d left): ${ref}"
  fi
done < <("${CLI}" images --no-trunc --format '{{.Repository}}:{{.Tag}}\t{{.ID}}' | sort -u)

mv "${TMP}" "${LEDGER}"
```

## Journaux persistants OOM, plantages et événements de fenêtres { #system-event-logs }

Lorsqu'un modèle local de longue durée ou un agent en arrière-plan disparaît pendant la nuit, il vous faut des faits issus du système d'exploitation plutôt que des hypothèses. Sous Linux avec `systemd`, trois commandes légères capturent la quasi-totalité des disparitions silencieuses.

### 1. Capture persistante des arrêts OOM (`journalctl` et `systemd-oomd`)

Les arrêts OOM du noyau et les événements de `systemd-oomd` (le démon espace utilisateur de gestion du manque de mémoire) sortent des journaux volatils au redémarrage s'ils ne sont pas persistés. Exécutez cette commande chaque jour ou à l'ouverture de session pour ajouter les nouveaux événements OOM dans un registre texte brut sans dupliquer les lignes (votre utilisateur doit appartenir au groupe `systemd-journal` ou `adm` pour lire les événements noyau du journal système) :

```bash
mkdir -p "$HOME/.local/state/crash-logs"
journalctl --cursor-file="$HOME/.local/state/crash-logs/oom.cursor" --no-pager \
  -g "Out of memory|Killed process|oom-kill|systemd-oomd" \
  >> "$HOME/.local/state/crash-logs/oom-events.log" 2>/dev/null || true
```

### 2. Triage des plantages avec vidage mémoire (`coredumpctl`)

Lorsqu'un binaire natif (C/C++/Rust/Qt/extension C Python) se termine sur `SIGSEGV` (erreur de segmentation) ou `SIGABRT` (signal d'abandon), `systemd-coredump` enregistre automatiquement les métadonnées de pile :

```bash
# List crashes from the past 7 days
coredumpctl list --since "7 days ago"

# Inspect the most recent crash without opening an interactive debugger
coredumpctl info --no-pager
```

### 3. Journal léger d'événements de fenêtres de bureau

Pour les agents **GUI** (interface graphique) tournant dans une session Wayland ou X11 sans tête, journalisez les ouvertures, fermetures et plantages de fenêtres dans un fichier tournant afin de savoir si un navigateur ou un éditeur s'est fermé proprement ou a disparu en plein milieu d'une étape :

```bash
# Example for X11 (xprop/xev) or Wayland compositors exposing an event socket:
# Redirect your compositor's event stream through a bounded log writer
log_window_event() {
  local log="$HOME/.local/state/crash-logs/window-events.log"
  mkdir -p "$(dirname "$log")"
  printf '%s %s\n' "$(date -u +%FT%TZ)" "$1" >> "$log"
  tail -n 2000 "$log" > "${log}.tmp" && mv "${log}.tmp" "$log"
}

# Usage example: log_window_event "closewindow browser-worker-1"
```

## Dépannage

| Symptôme | Cause probable | Correctif |
| :--- | :--- | :--- |
| `git merge-tree: unknown option --write-tree` | Version de Git antérieure à `2.38` | Mettez Git à jour (`git --version`) avant d'utiliser les fusions en store d'objets. |
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Un autre worker a fait avancer `main` pendant l'exécution des tests | Relancez `~/.local/bin/merge-branch-cas.sh` ; le mécanisme CAS a intercepté la course proprement. |
| Les tests échouent dans le worktree détaché faute de `.venv` ou `node_modules` | Les dossiers locaux de dépendances non suivis ne sont pas copiés dans un nouveau worktree Git | Pointez `TEST_CMD` vers votre binaire virtualenv partagé (par exemple `"$PWD/.venv/bin/pytest -q"` résolu avant `cd`) ou lancez `npm ci --offline` / `uv sync --frozen` à l'étape de vérification. |
| `git status` montre des annulations indexées sur `main` après une fusion CAS | `git update-ref` a déplacé `refs/heads/main` sans mettre à jour l'index ni l'arborescence de travail active | Gardez les modifications interactives sur des branches de fonctionnalités (`git merge --ff-only main`), ou synchronisez un checkout propre de `main` avec `git reset --keep HEAD`. |
| La fusion textuelle a réussi, les tests de production ont échoué | Conflit sémantique (par ex. secondes vs millisecondes entre deux branches) | Gardez les tests d'intégration dans le verrou du worktree détaché pour qu'aucune mauvaise fusion n'atteigne `main`. |
| Le script de quarantaine ignore des fichiers sur les montages `relatime` | Sous Linux, `relatime` (temps d'accès relatif, option de montage par défaut) ne met à jour `atime` que toutes les 24h ou lorsqu'il est plus ancien que `mtime` | C'est sûr pour un seuil de 30 jours ; vérifiez que `find ... -mtime +30 -atime +30` ne sélectionne que des scripts réellement périmés. |
| `coredumpctl list` renvoie vide après un plantage | `systemd-coredump` non installé ou `ulimit -c` à `0` | Installez `systemd-coredump` et vérifiez `/etc/systemd/coredump.conf`. |

Pour le modèle de gouvernance visant à garder les branches parallèles d'agents sans conflit et le nettoyage automatisé réversible, voir le chapitre 6 (*Parallel Merges & Hygiene*) de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]`.

## Modèles de prompts prêts à copier

### 1. Mettre en place une porte de fusion CAS en store d'objets pour branches parallèles

```text
Inspect this repository's test commands and branch layout.
Add a script `scripts/merge-branch-cas.sh` using `git merge-tree --write-tree`,
`git commit-tree`, a detached temporary worktree, and `git update-ref --stdin`
compare-and-swap on `refs/heads/main`.
Write a regression test simulating a semantic conflict (Branch A changes a helper
from seconds to milliseconds, Branch B adds a caller passing seconds) and prove the
gate rejects the merge without modifying the main working tree.
```

### 2. Auditer et mettre en quarantaine sûrement les scripts inutilisés depuis 30 jours

```text
Scan my scripts directory at <PATH> and generate a static JSON dependency map
checking references in crontab, ~/.config/systemd/user, and ~/Projects.
List every executable untouched for > 30 days with zero references.
Do not delete anything: move approved candidates to a dated quarantine folder and
install 14-day auto-restoring tripwire stubs that log caller PID and arguments on use.
```

### 3. Ajouter une journalisation persistante des événements OOM et plantages

```text
Create a lightweight Linux user-level systemd timer and script that appends kernel
OOM-kill, systemd-oomd, and coredumpctl crash summaries from the past 24 hours into
~/.local/state/crash-logs/ (capped at 2,000 lines, 0600 permissions) so silent
overnight worker deaths are visible in the morning.
```

### 4. Récupérer sûrement les worktrees Git périmés, branches fusionnées et caches de build

Collez ce prompt lorsque des exécutions parallèles d'agents laissent des worktrees orphelins, des branches fusionnées ou des artefacts de build volumineux qui saturent le disque ; remplacez `[workspace root]` et `[quarantine or backup folder]`.

```text
Audit [workspace root] for reclaimable Git and build waste without touching any dirty working tree or unmerged work.
1. List all `git worktree list --porcelain` entries, local branches already merged into `main`, and regenerable build/cache directories with exact disk size (`du -sh`).
2. Automatically prune only provably safe items: clean worktrees whose branch is already merged, and regenerable caches older than 14 days.
3. Move any unmerged or questionable stale directories to [quarantine or backup folder] instead of deleting them, and output a short decision table for every remaining item that needs my explicit approval.
```

### 5. Scinder un diff de branche trop volumineux en tranches relisibles avant la revue de code

Collez ce prompt lorsque le diff d'une branche dépasse la limite de lignes d'un outil de revue de code ou mélange des fichiers générés et lockfiles avec du code écrit à la main ; remplacez `[base branch]`, `[feature branch]` et `[max lines per review slice, e.g., 2000]`.

```text
Inspect `git diff --stat [base branch]...[feature branch]` (read-only first) and identify why the diff is oversized.
1. Separate generated artifacts, lockfiles, snapshots, and raw evidence JSONs from hand-written source and test changes; print exact line counts for each group.
2. Propose an ordered set of reviewable branches or commit ranges where each logic slice stays under [max lines per review slice, e.g., 2000] changed lines and passes tests independently.
3. After I confirm the split (or immediately if all generated files can be excluded via pathspecs), output the exact `git diff` commands or stacked review branches ready for independent code review.
```

### 6. Diagnostiquer des plantages répétés et blocages de processus bureau depuis les journaux système

Collez ce prompt lorsqu'un worker d'arrière-plan, un exécuteur de tests ou une application de bureau se fige ou quitte silencieusement à répétition, et que vous voulez une preuve forensique de la cause racine avant de toucher aux configurations ; remplacez `[failing app or service name]`, `[number of recent runs, e.g., 4]` et `[log output file]`.

```text
Investigate why [failing app or service name] failed or hung across its last [number of recent runs, e.g., 4] runs. Stay strictly READ-ONLY until the root cause is proven.
1. Inspect `journalctl`, `coredumpctl` (if available), process exit codes, and the app's own startup logs for the exact timestamp of each failure.
2. If the process is currently hung, inspect its open file descriptors, thread wait states, and CPU/I/O activity without killing it prematurely.
3. Write a concise forensic summary to [log output file] with exact log lines, the proven root cause (no guessing), the minimal fix, and the verification command that proves the crash no longer reproduces.
```

## Pour aller plus loin

- [Governing AI Agents, chapitre 6 : Parallel Merges and Hygiene](https://lennertvhoy.github.io/governing-ai-agents/#ch6) `[EN]` (guide compagnon sur la gouvernance des agents de code autonomes)
- [Orchestration par vagues](wave-orchestration.md)
- [Sauvegardes et survie des disques](../linux/backups-and-disk-survival.md)
- [Bureau Hyprland sans tête pour agents GUI](../safety/headless-agent-desktop.md)
