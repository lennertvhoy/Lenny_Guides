---
title: Vérifier le contenu d’une sauvegarde sous Linux
description: Repérez les dossiers manquants dans une sauvegarde chiffrée, restaurez un fichier et surveillez l’espace disque disponible.
---

# Vérifier le contenu d’une sauvegarde sous Linux { #sauvegardes-chiffrees-pieges-btrfs-et-survie-face-a-linflation-disque }

Pourquoi un dossier plein de fichiers apparaît-il vide dans votre sauvegarde ? Sous Linux, le système de fichiers Btrfs peut gérer ce dossier comme un sous-volume distinct. L’instantané du sous-volume parent ignore alors son contenu.

**Repérez les sous-volumes avant de synchroniser.** Un dossier vide risque d’entraîner la suppression des fichiers distants. Restaurez ensuite un fichier de la sauvegarde chiffrée et comparez-le à l’original.

!!! info "Prérequis"
    Linux sur une partition **Btrfs** (un système de fichiers Linux à copie sur écriture) avec `btrfs-progs`, **Snapper** (pour la gestion des instantanés), **`rclone`** (configuré avec un dépôt distant `crypt`), **`gitleaks`** (un outil en ligne de commande pour la détection de secrets) et **`docker`** ou **`podman`** pour l'exercice de restauration en conteneur propre. Les sections sur les miroirs Git, l'exercice de restauration et l'évolution du disque fonctionnent sur n'importe quel système de fichiers Linux.

## Termes clés avant de commencer

- **Sous-volume Btrfs :** Une arborescence de fichiers indépendante à l'intérieur d'une partition Btrfs. Un instantané Btrfs ne capture que son propre sous-volume et **s'arrête aux limites des sous-volumes imbriqués**, laissant tout sous-volume imbriqué monté à l'intérieur apparaître comme un dossier vide.
- **`rclone crypt` :** Un dépôt distant superposé dans `rclone` qui chiffre les noms et le contenu des fichiers sur votre machine avant de les envoyer vers le stockage cloud, afin que le fournisseur ne voie jamais de données en clair.
- **`gitleaks` :** Un outil rapide en ligne de commande qui inspecte les arborescences de travail et l'historique des commits Git pour repérer les clés d'API, jetons et clés privées exposés.
- **`uv` :** Un gestionnaire rapide de paquets et d'environnements Python dont le cache de téléchargement partagé se trouve dans `~/.cache/uv`.

## Problème

Trois pièges discrets sabotent les sauvegardes d'un poste de travail Linux bien avant que vous ne vous en rendiez compte :

1. **Répertoires vides dans les instantanés Btrfs :** `btrfs subvolume snapshot -r /home /path/to/snapshots/home-test` ne descend **pas** dans les sous-volumes imbriqués. Tout dossier transformé en sous-volume imbriqué apparaît comme un répertoire vide dans l'instantané, et un `rclone sync` sans garde-fou traite ce répertoire vide comme la réalité et supprime la copie distante.
2. **Copies incomplètes.** Une analyse peut exclure un fichier important. Git peut éliminer les objets inaccessibles. Les branches locales restent protégées par leurs références, même sans publication.
3. **Inflation silencieuse du disque :** Des jeux supprimés, des images de **VM** (machine virtuelle), des répertoires `.cache` et d'anciens instantanés Snapper bloquent discrètement plus de 100 Gio jusqu'à ce qu'un build échoue avec `ENOSPC` (No Space Left on Device, plus d'espace disponible).

## Ce qui fonctionne vraiment

### 1. Discipline aux frontières des sous-volumes

Séparez les répertoires en deux catégories claires :

- **Données utilisateur sauvegardées et journaux de vérification des sauvegardes :** Gardez-les à l'intérieur du sous-volume pris en instantané sous forme de **répertoires ordinaires**, jamais de sous-volumes imbriqués. Exécutez une vérification préalable `btrfs subvolume list -o /home` avant chaque instantané afin qu'un sous-volume imbriqué imprévu interrompe l'opération tôt au lieu de synchroniser des arborescences vides.
- **Arborescences régénérables à forte rotation (`Games`, `steamapps/common`, `shadercache`, disques temporaires de VM, `~/.cache`, clones éphémères d'agents) :** Sortez-les de `@home` vers des **sous-volumes frères** montés à ces emplacements. Sinon, les instantanés Snapper conservent indéfiniment sur le SSD les blocs de mises à jour de jeux et de VM supprimés.

### 2. Exclusions ciblées par `gitleaks` + `rclone cryptcheck` incrémentiel

Plutôt que de laisser un jeton isolé annuler toute la sauvegarde de la nuit :

1. **Analysez l'instantané Btrfs en lecture seule avec `gitleaks` :** Scannez l'arborescence de travail (`dir`), tout l'historique Git (`--log-opts=--all`) et les blobs indexés. Supprimez les extraits `Match` des journaux pour que les valeurs secrètes n'atterrissent jamais dans les logs de sauvegarde.
2. **Générez un filtre `rclone` par exécution :** Excluez uniquement les chemins signalés (ou les dossiers `.git` en cas de détection dans l'historique), et archivez à part dans une archive chiffrée les dépôts `.git` retenus (via un `git bundle create /path/to/private/repo.bundle --all` vérifié) ainsi que les fichiers `.env`.
3. **Vérifiez les envois de manière incrémentielle :** Un `rclone check` standard ne peut pas comparer directement les empreintes d'un dépôt `crypt` chiffré. Passez `--combined` à `rclone sync`, extrayez uniquement les chemins ajoutés ou modifiés, puis vérifiez ces chemins avec `rclone cryptcheck --files-from-raw` avant d'écrire un marqueur d'état horodaté. Combinez cela avec un `cryptcheck` glissant à budget de temps limité sur les répertoires plus anciens.

### 3. `git clone --mirror` + `git fsck --full` avant tout nettoyage destructif d'un dépôt

Avant de réécrire l'historique, d'élaguer les reflogs, d'expirer les objets inatteignables (`git gc --prune=now`) ou de supprimer d'anciens worktrees sur un dépôt important, réalisez d'abord un miroir complet en lecture seule hors de l'arborescence de travail et vérifiez le graphe d'objets.

### 4. Hygiène contre l'inflation disque sans casser les outils en cours d'exécution

Suivez l'espace libre par rapport à un **plancher explicite en Gio** dimensionné pour votre disque (plutôt qu'un pourcentage vague). Inspectez les extents partagés en copie sur écriture avec `btrfs filesystem du -s` avant de supposer que des fichiers dupliqués doublent l'occupation disque, vérifiez directement les verrous de `uv` au lieu d'utiliser `pgrep -f uv` (qui détecte à tort n'importe quel processus sans rapport contenant les lettres `uv`), et n'élaguez jamais automatiquement les volumes de conteneurs.

## Configuration et commandes

### 1. Vérification préalable des sous-volumes Btrfs et mesure consciente des reflinks

```bash
# Confirm no unexpected nested subvolumes sit inside /home before snapshotting
sudo btrfs subvolume list -o /home

# Check exclusive vs. shared (reflink/snapshot) bytes before deleting anything
btrfs filesystem du -s ~/Games ~/vms ~/.cache
```

Arrêtez les écritures et faites une sauvegarde. La migration comporte plusieurs étapes. Comparez aussi les contenus et arrêtez-vous à la moindre différence.

```bash
# 1. Copy with CoW reflinks into the new sibling subvolume mounted at /path/to/new_subvol
cp -a --reflink=always /path/to/source/. /path/to/new_subvol/ || exit 1

# 2. Verify file counts match before swapping names
find /path/to/source -mindepth 1 | wc -l
find /path/to/new_subvol -mindepth 1 | wc -l

diff -qr /path/to/source /path/to/new_subvol || exit 1
# 3. Keep the original as a rollback copy. Check the target name is unused.
test ! -e /path/to/source.pre-subvol-backup || exit 1
mv -T /path/to/source /path/to/source.pre-subvol-backup || exit 1
mkdir -p /path/to/source
# Mount the sibling subvolume at /path/to/source, then delete .pre-subvol-backup only after verification
```

Attendez jusqu'à 120 secondes après un `snapper delete` pour laisser Btrfs nettoyer en arrière-plan avant de consulter `df`.

### 2. Créer un miroir et vérifier un dépôt Git avant un nettoyage destructif

```bash
git clone --mirror --no-local /path/to/repo /path/to/backups/repo-pre-cleanup.git &&
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

Si `fsck --full` renvoie un code de sortie non nul, arrêtez tout et inspectez le dépôt avant d'élaguer quoi que ce soit.

Le miroir reprend les références annoncées et leur historique. Sauvegardez séparément les modifications en cours, les fichiers non suivis et le travail accessible uniquement via les journaux de références.

### 3. `rclone cryptcheck` incrémentiel à partir de `sync --combined`

Utilisez Bash et une destination `crypt` de test dont le stockage prend en charge les sommes de contrôle. Adaptez les trois chemins. Vérifiez la présence des fichiers attendus dans l’instantané, examinez les exclusions et prévisualisez les suppressions avec `rclone sync "$SNAP_DIR" "$DEST" --filter-from "$RUN_FILTER" --dry-run`. Arrêtez-vous en cas de suppression inattendue. La synchronisation peut effacer des fichiers à destination.

Le [rapport combiné](https://rclone.org/commands/rclone_sync/) [EN] utilise un symbole suivi d’une espace. Pour `+ notes/week 1.md` et `* summary.md`, attendez deux chemins et deux correspondances. Conservez les espaces des noms. Écartez les noms contenant un saut de ligne, ambigus dans ce format.

```bash
(
set -euo pipefail
export LC_ALL=C
SNAP_DIR=/path/to/read-only-snapshot
RUN_FILTER=/path/to/reviewed-filter.txt
DEST=encrypted:backup-drill
run=$(mktemp -d)
echo "Reports: $run"
rclone sync "$SNAP_DIR" "$DEST" --filter-from "$RUN_FILTER" --retries 1 \
  --combined "$run/report" --missing-on-dst "$run/new" --differ "$run/changed"

awk '
  !/^[=+*-] .+/ || /\r/ { exit 1 }
  /^[+*] / { print substr($0, 3) }
  END { if (!NR) exit 1 }
' "$run/report" | sort > "$run/paths"
sort "$run/new" "$run/changed" > "$run/expected"
cmp "$run/expected" "$run/paths"
if [[ ! -s "$run/paths" ]]; then
  echo "No changes reported. No files checked."
  exit 0
fi
rclone cryptcheck "$SNAP_DIR" "$DEST" --files-from-raw "$run/paths" \
  --match "$run/matches"
sort "$run/matches" > "$run/verified"
cmp "$run/paths" "$run/verified"
echo "Verified changed files: $(wc -l < "$run/verified")"
)
```

Conservez les rapports à part et protégez leur accès. Après un échec, vérifiez de nouveau la liste conservée ou tout l’instantané, même si la synchronisation suivante ne signale aucun changement. Vérifiez qu’aucune tâche n’utilise encore un ancien instantané avant de le retirer.

### 4. Traquer la croissance quotidienne du disque

```bash
du -xhd 2 ~ | sort -h | tail -n 25
du -sh ~/Games ~/vms ~/.cache 2>/dev/null

# Safe uv cache prune (check the lock file directly instead of pgrep -f)
# Review errors and stop if a cache operation is active.
fuser ~/.cache/uv/.lock
# Run only after checking the cache is idle:
# UV_LOCK_TIMEOUT=1800 uv cache prune
```

N'exécutez jamais `uv cache prune --force`, `podman volume prune` ou `docker volume prune` depuis des timers automatisés ; les volumes de conteneurs stockent des données persistantes et `--force` peut corrompre des environnements d'outils actifs.

## Exercice de restauration de sauvegarde chiffrée en conteneur propre { #restore-drill }

Une sauvegarde cloud chiffrée que vous n'avez jamais restaurée dans un environnement propre reste purement théorique. Exécuter une restauration depuis votre shell habituel s'appuie encore sur les caches de l'hôte, les trousseaux locaux et l'état implicite de `~/.config/rclone` qui n'existeront plus après une panne de disque.

Pour l’exercice trimestriel, choisissez un fichier inchangé de cet instantané. Adaptez les chemins et reprenez la même destination. Utilisez une image Docker fiable avec un shell, `rclone` et `sha256sum`. Seule la configuration de secours conservée hors ligne entre dans le conteneur. Elle doit fonctionner sans intervention. SHA-256 produit une empreinte de 64 chiffres hexadécimaux.

```bash
(
set -euo pipefail
SNAP_DIR=/path/to/read-only-snapshot
DEST=encrypted:backup-drill
RECOVERY=/path/to/recovery/rclone.conf
CANARY_REL=Documents/canary.txt
host=$(sha256sum < "$SNAP_DIR/$CANARY_REL") || exit 1
restored=$(docker run --rm --read-only --tmpfs /tmp:rw,noexec,nosuid \
  --mount "type=bind,src=$RECOVERY,dst=/config/rclone/rclone.conf,readonly" \
  --entrypoint /bin/sh rclone/rclone:1.68 \
  -c 'rclone --config /config/rclone/rclone.conf copyto "$1" /tmp/restored &&
      sha256sum < /tmp/restored' sh "$DEST/$CANARY_REL") || exit 1
for result in "$host" "$restored"; do
  [[ $result =~ ^[0-9a-f]{64}[[:space:]]{2}-$ ]] || exit 1
done
[[ $host == "$restored" ]] || exit 1
echo "PASS: checksums match"
)
```

Seul cet échantillon a été vérifié. Essayez aussi d’autres répertoires et versions. Une source absente, une restauration ratée ou une empreinte invalide ou différente doit produire un code non nul sans PASS. Le montage temporaire disparaît à la sortie, mais la mémoire peut être paginée sur disque.

<!-- check-procedure -->
- **Vérification:** Exécutez l'exercice de restauration en conteneur propre ci-dessus sur un fichier témoin connu en utilisant uniquement votre `rclone.conf` de secours en lecture seule (sans monter `$HOME` ni aucun cache de l'hôte) et comparez les empreintes SHA-256 entre l'hôte et le fichier restauré.
- **Attendu:** Le conteneur se termine avec le code `0`, affiche `PASS: checksums match` et supprime à la fois le conteneur et sa copie temporaire en clair à la sortie.
- **Si différent:** Si le déchiffrement échoue, vérifiez votre mot de passe et votre sel de récupération hors ligne avant de compter sur le dépôt distant ; si les empreintes diffèrent, inspectez les journaux récents de `rclone sync` et lancez immédiatement `rclone cryptcheck` sur ce chemin.

## Alerte sur la tendance disque par médiane glissante sur 14 jours { #disk-trend }

Les alertes sur seuil fixe se déclenchent trop tard, tandis que les alertes sur le diff d'un jour à l'autre crient au loup chaque fois que vous décompressez une image de machine virtuelle (VM) temporaire ou installez un gros jeu. Enregistrer l'espace libre quotidien en Gio et comparer les médianes glissantes sur 7 jours sur une fenêtre de 14 jours ignore les pics d'une journée tout en détectant une dérive régulière bien avant `ENOSPC`.

Enregistrez ce script Python utilisant uniquement la bibliothèque standard (par exemple sous le nom `disk-trend-check.py`) et lancez-le une fois par jour via un timer systemd ou une tâche cron :

```python
#!/usr/bin/env python3
"""Log daily free GiB and alert on a <40 GB floor or 14-day downward median trend."""
import csv
import datetime as dt
import pathlib
import shutil
import statistics
import sys

MOUNT = pathlib.Path("/home")
LOG = pathlib.Path.home() / ".local/state/disk-trend.csv"
FLOOR_GB = 40.0   # Immediate alert floor in decimal gigabytes (40 * 10^9 bytes)
DROP_GIB = 5.0    # Sustained median drop across the 14-day window to trigger a warning

usage = shutil.disk_usage(MOUNT)
free_gb = usage.free / 1e9
free_gib = usage.free / (1024 ** 3)
today = dt.date.today().isoformat()

LOG.parent.mkdir(parents=True, exist_ok=True)
rows: dict[str, float] = {}
if LOG.exists():
    with LOG.open(newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            rows[row["date"]] = float(row["free_gib"])
rows[today] = round(free_gib, 2)

with LOG.open("w", newline="", encoding="utf-8") as fh:
    writer = csv.writer(fh)
    writer.writerow(["date", "free_gib"])
    for day, val in sorted(rows.items()):
        writer.writerow([day, f"{val:.2f}"])

if free_gb < FLOOR_GB:
    print(f"ALERT: free space below {FLOOR_GB:.0f} GB floor ({free_gib:.1f} GiB / {free_gb:.1f} GB)")
    sys.exit(2)

recent_14 = [val for _, val in sorted(rows.items())][-14:]
if len(recent_14) >= 14:
    older_med = statistics.median(recent_14[:7])
    newer_med = statistics.median(recent_14[7:])
    drop = older_med - newer_med
    if drop >= DROP_GIB and recent_14[-1] < older_med:
        print(
            f"ALERT: 14-day median trend down {drop:.1f} GiB "
            f"(prior 7d median {older_med:.1f} GiB -> recent 7d median {newer_med:.1f} GiB)"
        )
        sys.exit(1)

print(f"OK: {free_gib:.1f} GiB free ({free_gb:.1f} GB); {len(recent_14)} daily samples logged")
```

Un pic de 60 Gio sur une seule journée nettoyé le lendemain ne déplace qu'un échantillon sur 7 et laisse la médiane sur 7 jours intacte, tandis qu'une fuite régulière de 1 Gio/jour abaisse la médiane d'environ 7 Gio sur 14 jours et sort avec le code `1` afin que votre outil d'alerte vous prévienne à temps.

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| `rclone sync` veut supprimer des dossiers distants après un instantané Btrfs | Un dossier dans `/home` est un sous-volume Btrfs imbriqué et apparaît vide dans l'instantané | Exécutez `sudo btrfs subvolume list -o /home` avant chaque instantané ; gardez les dossiers sauvegardés comme des répertoires ordinaires et déplacez les arborescences à forte rotation dans des sous-volumes frères. |
| `df -h` n'affiche presque aucun espace libéré juste après `snapper delete` | Btrfs nettoie de manière asynchrone en arrière-plan les extents des instantanés supprimés | Attendez jusqu'à 120 secondes (ou exécutez `sudo btrfs filesystem sync /home`) et inspectez les extents partagés avec `btrfs filesystem du -s`. |
| `rclone sync` échoue avec des erreurs de quota de stockage alors que `rclone about` semble indiquer de la place | Les fichiers cloud purgés s'accumulent dans une corbeille distante cachée | Vérifiez l’espace utilisé et la corbeille avant de modifier la rétention. Désactiver la corbeille peut rendre la suppression définitive. |

## Modes d'échec et limites réelles

- **Pièges de quota dans les corbeilles cloud :** Vérifiez l’espace utilisé et la corbeille avant de modifier la rétention. Désactiver la corbeille peut rendre la suppression définitive.
- **Illusions dues aux reflinks :** Un simple `du -sh` compte en double les blocs Btrfs partagés par reflink entre fichiers et instantanés. Vérifiez d'abord avec `btrfs filesystem du -s`.
- **Les exclusions n'effacent pas des secrets déjà poussés :** Exclure un dépôt `.git` protège les sauvegardes cloud futures, mais si un secret est déjà passé dans un push Git public, révoquez et renouvelez immédiatement l'identifiant.

## Modèles de prompts prêts à copier

Remplacez le texte entre `[crochets]` par votre propre dépôt distant, chemin de fichier témoin et point de montage avant de coller (adapté du chapitre 6 de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6) [EN]).

### Exercice de restauration de sauvegarde et tendance disque

```text
Build two small, reversible operational checks for this Linux host:
1. A clean-container encrypted backup restore drill script targeting remote [rclone crypt remote] and canary file [canary file path, e.g., Documents/canary.txt] that mounts only a read-only recovery `rclone.conf` into an ephemeral `--rm` container with `--tmpfs /tmp`, restores the canary file, compares its SHA-256 hash against the host file, prints PASS/FAIL, and reports any risk of swap writes.
2. A daily standard-library Python disk-trend check watching [mount path, e.g., /home] that appends `(date, free_gib)` to `~/.local/state/disk-trend.csv` and exits non-zero only if free space drops below [floor GB, e.g., 40 GB] or the 14-day rolling median falls by at least [drop GiB, e.g., 5 GiB] (ignoring 1-day VM or game spikes).
Do not print or copy any credentials from `rclone.conf`. Run both scripts locally on synthetic or read-only inputs and show the raw exit codes and outputs.
```

## Pour aller plus loin

- [Hygiène des secrets et exports publics](../safety/secret-hygiene-and-exports.md)
- [Cohabitation avec le jeu et isolation par cgroups](gaming-coexistence-and-x3d.md) (isolation CPU/mémoire via **cgroup**, ou groupe de contrôle Linux)
- [Governing AI Agents : Chapitre 6](https://lennertvhoy.github.io/governing-ai-agents/#ch6) [EN] : résilience opérationnelle, exercices de restauration et bibliothèque de prompts.
- [Documentation rclone cryptcheck](https://rclone.org/commands/rclone_cryptcheck/) [EN]
