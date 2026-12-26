---
title: Pouvoir revenir en arrière
description: Testez une fusion, gardez la possibilité de restaurer un script et consultez les journaux Linux en cas de panne.
---

# Pouvoir revenir en arrière { #fusions-git-paralleles-quarantaine-sure-et-journaux-de-plantage }

Testez la modification à part et gardez la version qui fonctionne. Consignez ce qui se passe pour retrouver la cause d’une panne, même plusieurs jours après.

Avec Git, un outil de gestion de versions, [testez les modifications ensemble](#object-store-merge). Ne mettez la branche à jour que si elle n’a pas changé entre-temps. Une tâche planifiée dépend encore d’un ancien script ? [Restaurez-le au prochain appel](#quarantine-cleanup). Si un programme s’arrête la nuit, consultez les [journaux Linux](#system-event-logs).

!!! info "Prérequis"
    - Pour les scripts de fusion et de quarantaine, utilisez Git 2.38+ (requis pour `git merge-tree --write-tree`), Bash 4+ et Python 3.11+ avec SQLite sous Linux, macOS ou Windows via WSL (Windows Subsystem for Linux).
    - Sous macOS, installez une version récente de Bash (`brew install bash`) et GNU find (`brew install findutils`, remplacez `find` par `gfind`).
    - Pour les images de conteneurs, vous pouvez utiliser l’interface en ligne de commande (CLI) de Docker ou Podman.
    - Pour les plantages et le manque de mémoire (OOM, out of memory), utilisez Linux avec `systemd` (`journalctl`, `coredumpctl` et éventuellement `systemd-oomd`). Le suivi des fenêtres sous Wayland ou X11 est facultatif.

## Séparer les journaux du code { #garder-la-telemetrie-des-demons-hors-de-git }

Quand un service en arrière-plan inscrit l’heure dans un fichier suivi par Git, le projet apparaît comme modifié même si personne n’a touché au code. Cela peut provoquer des conflits de fusion ou interrompre un *rebase*, qui réapplique les modifications sur une version plus récente. Réservez Git au code, à la documentation et aux changements intentionnels des personnes ou vérifiés après intervention d’un agent.

Avant de lancer des agents en parallèle, sortez les signes d’activité, les journaux, les durées et l’état de la file des fichiers Markdown ou JSON (texte structuré) suivis par Git. Une base SQLite privée comme `~/.local/state/agent-ops/telemetry.db` peut les accueillir. Avec `chmod 0600`, seul le propriétaire peut lire et écrire. Le mode WAL (write-ahead logging) inscrit les changements dans un journal avant de mettre à jour la base.

## Fusions dans le store d'objets avec compare-and-swap { #object-store-merge }

### Pourquoi les fusions sur l'arborescence active cassent les workflows parallèles

Exécuter `git checkout main && git merge worker-branch` dans votre checkout principal peut perturber vos modifications si deux agents terminent de manière rapprochée ou que vous avez des modifications non validées ouvertes dans votre éditeur. Pire encore, une fusion Git à 3 voies purement textuelle peut sortir avec le code `0` tout en introduisant un **conflit sémantique** : par exemple, le Worker A change `retry_delay(value)` de secondes en millisecondes pendant que le Worker B ajoute un nouvel appelant `retry_delay(30)` qui suppose des secondes. Git fusionne les deux fichiers proprement, et la production casse en silence.

### Ce qui fonctionne en pratique

Calculez la fusion à l'intérieur de la base d'objets Git sans toucher à votre arborescence de travail, exécutez votre vraie suite de tests dans un **worktree** temporaire détaché (un répertoire de travail extrait séparément partageant le même store d'objets Git, positionné directement sur un hash de commit plutôt que sur une branche nommée), et n'avancez `refs/heads/main` que par une mise à jour atomique **CAS** (Compare-And-Swap) afin qu'une fusion concurrente ne soit jamais écrasée. Dans le schéma ci-dessous, un **SHA** est l'empreinte cryptographique identifiant un objet Git, et **HEAD** est le pointeur de Git vers le commit actif ou la pointe de branche.

```mermaid
flowchart LR
    A["Lire OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(store d'objets pur, 0 édition locale)"]
    B --> C["git commit-tree<br/>(SHA du commit candidat)"]
    C --> D["Worktree temp détaché<br/>(exécuter les vrais tests unitaires/intégration)"]
    D -->|"Tests réussis"| E["git update-ref --stdin<br/>(CAS : OLD_SHA attendu)"]
    D -->|"Tests échoués"| F["Abandonner & supprimer le worktree temp<br/>(main intacte)"]
    E -->|"OLD_SHA a bougé"| G["Refaire la fusion et les tests depuis la nouvelle version de main"]
```

Après `mkdir -p ~/.local/bin`, enregistrez ce script sous `~/.local/bin/merge-branch-cas.sh`. Utilisez Bash dans un dépôt de confiance avec une identité Git configurée. Indiquez une branche locale ou un identifiant de commit complet, la branche cible, une commande de test fiable puis les autres branches dans l’ordre de fusion. L’[exemple à deux branches](wave-orchestration.md#combine-streams) utilise le même script. Un répertoire de travail distinct ne protège pas des tests malveillants.

```bash
#!/usr/bin/env bash
# merge-branch-cas.sh worker [target [test-command [extra-workers...]]]
set -euo pipefail
first="${1:?missing worker}"
target="${2:-main}"
TEST_CMD="${3:-pytest -q}"
ref="refs/heads/$target"
git check-ref-format "$ref"
OLD_SHA=$(git rev-parse --verify "$ref^{commit}")
[[ ${EXPECTED_BASE:-$OLD_SHA} == "$OLD_SHA" ]] || { echo "Base moved" >&2; exit 1; }
inputs=()
for rev in "$first" "${@:4}"; do
  sha=$(git rev-parse --verify --end-of-options "$rev^{commit}")
  inputs+=("$sha")
done

tmp=$(mktemp -d "${TMPDIR:-/tmp}/git-verify-XXXXXX")
cleanup() {
  if [[ -d "$tmp/test" ]]; then
    git worktree remove --force "$tmp/test" || return 1
  fi
  rm -f "$tmp/paths" "$tmp/shared"
  rmdir "$tmp"
}
trap cleanup EXIT
for sha in "${inputs[@]}"; do
  git diff --no-renames --name-only "$OLD_SHA...$sha" >> "$tmp/paths"
done
LC_ALL=C sort "$tmp/paths" | LC_ALL=C uniq -d > "$tmp/shared"
if [[ -s "$tmp/shared" ]]; then
  echo "Review overlapping paths before merging" >&2
  cat "$tmp/shared" >&2
  exit 1
fi

candidate=$OLD_SHA
for sha in "${inputs[@]}"; do
  if git merge-base --is-ancestor "$sha" "$candidate"; then
    continue
  fi
  tree=$(git merge-tree --write-tree --no-messages "$candidate" "$sha")
  candidate=$(git commit-tree "$tree" -p "$candidate" -p "$sha" \
    -m "Merge $sha into $target")
done
if [[ $candidate == "$OLD_SHA" ]]; then
  echo "Already integrated"
  exit 0
fi
git worktree add --quiet --detach "$tmp/test" "$candidate"
echo "Testing $candidate against base $OLD_SHA"
(cd "$tmp/test" && OLD_SHA="$OLD_SHA" bash -euo pipefail -c "$TEST_CMD")
git merge-base --is-ancestor "$OLD_SHA" "$candidate"
printf 'update %s %s %s\n' "$ref" "$candidate" "$OLD_SHA" | git update-ref --stdin
echo "Updated $ref to $candidate"
```

Travaillez de préférence sur une autre branche. `update-ref` déplace uniquement la référence. Si vous travaillez sur `main`, les fichiers et l’index restent en place et peuvent donner l’impression d’une annulation préparée. Examinez `git diff` et `git diff --cached` et préservez vos modifications avant de synchroniser.

<!-- check-procedure -->
- **Vérification:** Dans un dépôt jetable, créez `worker` et `other` avec deux commits distincts à partir de `main`. Gardez une modification locale et un fichier non suivi. Essayez d’abord `false` comme test, puis lancez la commande ci-dessous.
- **Attendu:** Les deux essais échouent. Le premier laisse `main` intacte. Le second simule une mise à jour concurrente pendant le test. `main` doit toujours pointer sur `other` et vos deux fichiers doivent rester intacts.
- **Si différent:** Vérifiez la mention « expected » et les deux lignes identiques de `git rev-parse main other`. Recommencez la fusion et les tests à partir du nouveau commit. Ne relisez jamais `OLD_SHA` après les tests.

```bash
bash ~/.local/bin/merge-branch-cas.sh worker main \
  'git merge-base --is-ancestor "$OLD_SHA" refs/heads/other && git update-ref refs/heads/main refs/heads/other "$OLD_SHA"'
```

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

Utilisez un dossier privé sur un système de fichiers qui accepte les liens physiques. Vérifiez les tâches planifiées et gardez une sauvegarde séparée. Le relevé peut manquer les appels dynamiques. Consultez les dates de lecture et de modification avant l’analyse, qui peut modifier la date d’accès. Passez à `quarantine-scripts.sh` un seul exécutable approuvé à la fois. Suspendez les écritures et les appels pendant l’installation. Un lien physique conserve l’original pendant qu’un renommage atomique le remplace par un script provisoire.

```bash
#!/usr/bin/env bash
# bash quarantine-scripts.sh /absolute/path/to/approved-script
set -euo pipefail
umask 077
script=${1:?supply one reviewed script}
[[ $script == /* && -f $script && -O $script && -x $script && ! -L $script ]]
[[ -n $(find "$script" -type f -perm -100 -mtime +30 -atime +30 -print) ]] ||
  { echo "Too recent or unsuitable" >&2; exit 1; }
marker=QUARANTINE_TRIPWIRE_STUB
if grep -q "$marker" "$script"; then exit 1; else [[ $? == 1 ]]; fi
dir=$(mktemp -d "${script%/*}/.quarantine-$(date -u +%F)-XXXXXX")
ln "$script" "$dir/original"
{
  printf '#!/usr/bin/env bash\n# %s\n' "$marker"
  printf 'dir=%q\nscript=%q\n' "$dir" "$script"
  cat <<'STUB'
set -euo pipefail
log() {
  (umask 077; printf '%s %s ppid=%s\n' "$(date -u +%FT%TZ)" "$1" "$PPID" >> "$dir/tripwire.log")
}
fail() {
  echo "Recovery failed. Check $dir/original and the backup." >&2
  log FAILED
  exit 1
}
src=$dir/original
[[ -f $src && -x $src && ! -L $src && ! $src -ef $script ]] || fail
if grep -q QUARANTINE_TRIPWIRE_STUB "$src"; then fail; else [[ $? == 1 ]] || fail; fi
mv -f "$src" "$script" || fail
log RESTORED || echo "Could not write recovery log" >&2
exec "$script" "$@"
STUB
} > "$dir/stub"
chmod 700 "$dir/stub"
mv -f "$dir/stub" "$script"
printf 'Archive: %s/original\n' "$dir"
```

Essayez dans un dossier jetable avec un script lu et modifié pour la dernière fois il y a 32 jours. Déplacez `original`, puis appelez le remplaçant avec un argument fictif. Attendez un code non nul et une seule ligne `FAILED` avec l’heure et l’identifiant du processus parent, sans argument. Remettez `original` en place et vérifiez que le programme reçoit les arguments intacts. Deux appels simultanés peuvent imposer un nouvel essai. Après 14 jours, consultez chaque journal et la liste ci-dessous. Une tâche mensuelle peut encore avoir besoin du script.

```bash
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 \
  -exec grep -l '^# QUARANTINE_TRIPWIRE_STUB$' {} +
```

### 3. Quarantaine de 14 jours des images de conteneurs (jamais `prune -a`)

Une image peut servir à restaurer une version même sans conteneur. Enregistrez cet exemple sous `quarantine-images.sh`. Il indique les candidats après 14 jours d’observation. Lancez-le régulièrement et vérifiez les conteneurs arrêtés ou actifs, les étiquettes modifiées et les compilations hors ligne. Les relevés ponctuels ne prouvent pas une absence continue d’utilisation.

```bash
#!/usr/bin/env bash
# Works with docker or podman: CONTAINER_CLI=podman ~/.local/bin/quarantine-images.sh
set -euo pipefail

CLI="${CONTAINER_CLI:-docker}"
STATE_DIR="${HOME}/.local/state/image-quarantine/${CLI##*/}"
LEDGER="${STATE_DIR}/unused-since.tsv"
GRACE_SEC=$((14 * 86400))
NOW="$(date +%s)"
mkdir -p "${STATE_DIR}"
touch "${LEDGER}"

# Keep the old ledger if an inventory command fails.
containers=$("$CLI" ps -aq --no-trunc)
images=$("$CLI" images --no-trunc --format '{{.Repository}}:{{.Tag}}\t{{.ID}}' | sort -u)
IN_USE_IDS=()
while IFS= read -r container; do
  [[ -n $container ]] || continue
  img=$("$CLI" container inspect --format '{{.Image}}' "$container")
  [[ -n $img ]]
  IN_USE_IDS+=("${img#sha256:}")
done <<< "$containers"
in_use() {
  local target_id="${1#sha256:}"
  for img_id in "${IN_USE_IDS[@]:-}"; do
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
    echo "REVIEW (>=14d since first observation): ${ref} (${id})"
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
  else
    days_left=$(( (GRACE_SEC - (NOW - first_seen)) / 86400 ))
    printf '%s\t%s\t%s\n' "${id}" "${first_seen}" "${ref}" >> "${TMP}"
    echo "KEEP (${days_left}d left): ${ref}"
  fi
done <<< "$images"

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
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Un autre worker a fait avancer `main` pendant l'exécution des tests | Relancez la fusion et les tests avec `bash ~/.local/bin/merge-branch-cas.sh worker main "pytest -q"`. |
| Les tests échouent dans le worktree détaché faute de `.venv` ou `node_modules` | Les dossiers locaux de dépendances non suivis ne sont pas copiés dans un nouveau worktree Git | Pointez `TEST_CMD` vers votre binaire virtualenv partagé (par exemple `"$PWD/.venv/bin/pytest -q"` résolu avant `cd`) ou lancez `npm ci --offline` / `uv sync --frozen` à l'étape de vérification. |
| `git status` montre des annulations indexées sur `main` après une fusion CAS | `git update-ref` a déplacé `refs/heads/main` sans mettre à jour l'index ni l'arborescence de travail active | Gardez les modifications interactives sur des branches de fonctionnalités (`git merge --ff-only main`), ou synchronisez un checkout propre de `main` avec `git reset --keep HEAD`. |
| La fusion textuelle a réussi, les tests de production ont échoué | Conflit sémantique (par ex. secondes vs millisecondes entre deux branches) | Gardez les tests d'intégration dans le verrou du worktree détaché pour qu'aucune mauvaise fusion n'atteigne `main`. |
| Ancienne date d’accès | Les options de montage peuvent retarder ou empêcher la mise à jour | Vérifiez les tâches planifiées. |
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
Conservez une sauvegarde. Isolez les scripts approuvés et réexaminez-les après 14 jours.
Journalisez uniquement heure, résultat et identifiant du processus parent. Arrêtez-vous si l’original manque.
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
