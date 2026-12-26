---
title: Partager du code sans divulguer de secrets
description: Préparez une première publication sur GitHub à partir des fichiers approuvés, vérifiez les métadonnées des images et bloquez la publication si un contrôle échoue.
---

# Partager du code sans divulguer de secrets { #exports-publics-avec-blocage-en-cas-dechec-et-hygiene-des-secrets }

Même après sa suppression dans un fichier, un mot de passe peut rester dans les anciens commits Git. Pour une première publication sur GitHub, copiez uniquement les fichiers approuvés dans un dossier vide. Créez un premier commit sans historique. Vérifiez aussi les métadonnées cachées des images. Bloquez la publication tant que tous les contrôles requis n’ont pas réussi.

!!! info "Outils CLI requis"
    - **Export et audit de base :** `git`, `rsync`, **`gitleaks`** (un scanner rapide de secrets en ligne de commande), `python3` et Bash 4+ (sous macOS, installez Bash 4+ via `brew install bash` car Apple livre Bash 3.2, qui ne prend pas en charge `shopt -s globstar` utilisé à la section 2).
    - **Nettoyage optionnel des images et captures d'écran :** **`exiftool`** (outil de lecture/suppression de métadonnées) ou ImageMagick `mogrify`, plus **`tesseract`** (un moteur OCR open source, de reconnaissance optique de caractères) si votre dépôt contient des captures d'écran ou des images.

## Problème

Exécuter `git push` directement depuis un dépôt de travail privé vers un dépôt GitHub public expose régulièrement des éléments que vous n'avez jamais voulu publier :

- **Secrets commités et oublis de `.env` :** Même si `.env` est ignoré aujourd'hui, d'anciens commits, jeux de test ou fichiers `*.sqlite` conservent souvent de vraies clés d'API, webhooks ou mots de passe.
- **Métadonnées Git indiscrètes :** Les historiques locaux exposent des adresses courriel personnelles, des noms d'hôtes internes et des signatures automatiques d'agents (`Co-authored-by: <local-agent>@localhost`).
- **Contexte réseau et système de fichiers exposé :** Des chemins codés en dur (`/home/<user>/...`), des adresses **Tailscale** (un VPN maillé chiffré basé sur WireGuard) / **CGNAT** (Carrier-Grade NAT, `100.64.0.0/10`), des sous-réseaux **LAN** (réseau local) privés et des domaines internes se cachent dans les scripts, commentaires et journaux.
- **Métadonnées binaires cachées :** Les captures d'écran renferment des **blocs `tEXt` PNG** (blocs de texte intégrés) ou du texte lisible dans un terminal ; les fichiers `.pptx` et `.docx` embarquent noms d'auteurs, champs société et notes de présentateur ; les JPEG portent des balises EXIF d'appareil photo et de position GPS.

Établir une liste noire de fichiers dans un répertoire de travail vivant reste fragile. Un seul fichier oublié ou un commit ancien expose l'ensemble.

## Ce qui fonctionne vraiment

Construisez vos publications publiques **avec blocage en cas d'échec** dans un répertoire d'assemblage séparé : ne copiez que les fichiers relus dans un dossier vierge, écrasez l'historique en un commit racine orphelin sous votre identité noreply GitHub, supprimez les métadonnées binaires et bloquez le push tant que chaque contrôle automatisé ne sort pas avec le code `0`.

```mermaid
flowchart LR
    A["Dépôt de travail privé<br/>(historique complet, .env, chemins locaux)"] -->|"Copie sur liste blanche<br/>(exclure .git/ et état d'exécution)"| B["Répertoire d'assemblage propre"]
    B -->|"Purger EXIF/tEXt et props XML<br/>Nettoyer chemins, IP, courriels"| C["Arborescence assainie"]
    C -->|"git init -b main<br/>identité noreply, 1 commit racine"| D["Dépôt à racine orpheline"]
    D -->|"Script d'audit pre-push<br/>(gitleaks + regex + git log)"| E{"Code de sortie 0 ?"}
    E -- "Oui" --> F["Prêt pour publication publique"]
    E -- "Non (moindre alerte)" --> G["BLOQUÉ : Corriger et ré-assembler"]
```

### Règles fondamentales du pipeline

1. **Ne copiez jamais `.git/` dans un nouvel export public.** Démarrez par un commit racine orphelin (`git init -b main`). Si un dépôt public existant possède déjà des forks externes, des étoiles ou des étiquettes de version, conservez son historique public et ajoutez des commits additifs assainis, sauf si une fuite confirmée de secret impose une purge complète de l'historique et le renouvellement de l'identifiant.
2. **Utilisez une identité de commit GitHub noreply.** Définissez l'auteur et le committer sur `<id>+<username>@users.noreply.github.com` (depuis GitHub Settings -> Emails) et supprimez les lignes `Co-authored-by:` locales.
3. **Séparez l'état opérationnel du code produit.** Excluez `.env`, `.env.*` (en ne gardant que `.env.example` rempli de valeurs factices), les clés privées (`*.pem`, `*.key`, `*.p12`), les bases de données (`*.sqlite*`, `*.db`) et l'état interne des agents (`WORKLOG.md`, `STATE.yaml`, `.claude/`, `.opencode/`, `evidence/`), sauf si le dépôt est lui-même un modèle public de gestion d'état.
4. **Purgez images et documents enrichis.** Supprimez les blocs EXIF/PNG `tEXt` avant l'assemblage, passez les captures d'écran à l'OCR pour repérer d'éventuels jetons ou noms d'hôtes dans des terminaux capturés, et inspectez les propriétés XML des `.docx`/`.pptx`/`.xlsx`/`.pdf` (`author`, `lastModifiedBy`, `company`, notes de présentateur).
5. **Préservez les licences et attributions existantes.** N'écrasez jamais des licences copyleft (`AGPL-3.0`, `GPL-3.0`), spécifiques ou des mentions de copyright tierces par un fichier `MIT` générique.
6. **Échouez de manière sûre dans la sortie d'audit.** Lorsqu'une analyse signale une correspondance, n'affichez que le chemin du fichier, le numéro de ligne et l'identifiant de règle ; n'imprimez jamais la valeur secrète détectée dans les journaux ou le terminal.

## Configuration et commandes

### 1. Préparer une publication à racine orpheline propre (copie sur liste blanche + exclusions bloquantes)

Écrivez une liste blanche explicite des chemins de premier niveau à publier (afin que les dossiers de brouillons non suivis et notes privées ne soient jamais copiés), puis appliquez des exclusions de sécurité cohérentes avec la règle n°3 et le contrôle d'audit n°3 ci-dessous (notez que `--include='.env.example'` précède `--exclude='.env.*'`) :

Ouvrez une nouvelle session Bash. Examinez tous les sous-répertoires indiqués, fichiers cachés compris. Cet exemple de nouveau dépôt autorise une seule adresse. Pour un projet existant, conservez les attributions et comparez chaque champ à la liste complète des adresses approuvées.

```bash
set -euo pipefail
REPO_NAME="my-project"
SRC="$HOME/Projects/$REPO_NAME"
EXPORT=$(mktemp -d)
STAGE="$EXPORT/$REPO_NAME"
mkdir "$STAGE"

# Explicit allowlist of reviewed public paths (edit to match your repo)
cat <<'EOF' > "$EXPORT/export-allowlist.txt"
README.md
LICENSE
.env.example
src/
docs/
tests/
EOF

# Copy only allowlisted paths while also excluding secrets, keys, DBs, and agent state
rsync -arv \
  --files-from="$EXPORT/export-allowlist.txt" \
  --include='.env.example' \
  --exclude='.git/' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.pem' \
  --exclude='*.key' \
  --exclude='*.p12' \
  --exclude='*.pfx' \
  --exclude='*.kdbx' \
  --exclude='*.sqlite*' \
  --exclude='*.db' \
  --exclude='.claude/' \
  --exclude='.opencode/' \
  --exclude='.worktrees/' \
  --exclude='WORKLOG.md' \
  --exclude='STATE.yaml' \
  --exclude='evidence/' \
  "$SRC/" "$STAGE/"

links=$(find "$STAGE" -type l -print)
if [[ -n "$links" ]]; then echo "Review symbolic links first"; exit 1; fi
cd "$STAGE"
git init -b main
git config user.name "<Your Public Name>"
git config user.email "<id>+<username>@users.noreply.github.com"
printf "Review files in %s\n" "$STAGE"
```

### 2. Supprimer les blocs EXIF/tEXt des images et contrôler les captures par OCR

Activez `shopt -s globstar nullglob` dans Bash afin que `**/*.{png,jpg,jpeg}` parcoure chaque sous-dossier de l'arborescence assemblée :

```bash
# Strip all EXIF / XMP / PNG tEXt metadata in-place (requires exiftool or imagemagick)
find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) \
  -exec exiftool -overwrite_original -all= {} +

# Optional fallback with ImageMagick:
# find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) -exec mogrify -strip {} +

# OCR scan all staged screenshots recursively for stray hostnames, tokens, or emails
shopt -s globstar nullglob dotglob nocaseglob
for img in "$STAGE"/**/*.{png,jpg,jpeg}; do
  [ -f "$img" ] || continue
  text=$(tesseract "$img" stdout) || exit 1
  if grep -qiE '(@|sk-|ghp_|token|password|192\.168\.)' <<< "$text"; then
    echo "CHECK OCR: $img"
    exit 1
  fi
  unset text
done
```

Inspectez les images, vérifiez les métadonnées restantes avec `exiftool` et relisez la liste des fichiers avant le premier commit local. Gardez le script de contrôle hors du dépôt.

```bash
git -C "$STAGE" add -A
git -C "$STAGE" diff --cached --stat
# Review the staged content before continuing.
git -C "$STAGE" commit -m "Initial public release"
cd "$EXPORT"
```

### 3. Script d'audit pre-push prêt à copier

Enregistrez ceci sous `pre-push-audit.sh`, exécutez-le sur votre dépôt assemblé et traitez tout code de sortie non nul comme un blocage strict de publication. Il utilise des motifs génériques et n'affiche que les identifiants de règles, jamais les chaînes secrètes brutes :

```bash
#!/usr/bin/env bash
set -euo pipefail

REPO="${1:-.}"
NOREPLY_EMAIL="${2:?Supply the approved GitHub noreply address}"
[[ $NOREPLY_EMAIL =~ ^[0-9]+\+[a-zA-Z0-9-]+@users\.noreply\.github\.com$ ]] || exit 2
changes=$(git -C "$REPO" status --porcelain --untracked-files=all)
if [[ -n "$changes" ]]; then echo "FAIL [UNREVIEWED_CHANGES]"; exit 1; fi
FAIL=0

echo "==> [1/5] Scanning git history and working tree with gitleaks"
gitleaks git "$REPO" --log-opts=--all --redact || FAIL=1
gitleaks dir "$REPO" --redact || FAIL=1

echo "==> [2/5] Checking git identity, branches, and tags"
check_identities() {
  awk -F '\t' -v approved="$NOREPLY_EMAIL" '
    NF != 3 { print "FAIL [IDENTITY_FORMAT]", NR; failed=1; next }
    $2 != approved { print "FAIL [AUTHOR]", NR; failed=1 }
    $3 != approved { print "FAIL [COMMITTER]", NR; failed=1 }
    END { if (!NR || failed) exit 1 }
  '
}
git -C "$REPO" log --no-show-signature --all --format='%H%x09%ae%x09%ce' | check_identities || FAIL=1
git -C "$REPO" branch -a
git -C "$REPO" tag -l

echo "==> [3/5] Checking forbidden filenames"
BAD_FILES=$(find "$REPO" -path "$REPO/.git" -prune -o \
  \( -type l -o -name '.env' -o \( -name '.env.*' ! -name '.env.example' \) \
     -o -name '*.pem' -o -name '*.key' -o -name '*.p12' -o -name '*.pfx' \
     -o -name '*.kdbx' -o -name 'id_rsa*' -o -name 'id_ed25519*' \
     -o -name '*.sqlite*' -o -name '*.db' -o -name '*.har' -o -name '*.pcap*' \) -print)
if [[ -n "$BAD_FILES" ]]; then
  echo "FAIL [FORBIDDEN_FILES]:"
  echo "$BAD_FILES"
  FAIL=1
fi

echo "==> [4/5] Running generic secret, path, and network regex sweep"
python3 - "$REPO" <<'PY' || FAIL=1
import pathlib, re, sys

root = pathlib.Path(sys.argv[1])
RULES = [
    ("PRIVATE_KEY", re.compile(r"-----BEGIN [A-Z0-9 ]*(PRIVATE KEY|PGP PRIVATE KEY BLOCK|OPENSSH PRIVATE KEY)-----")),
    ("VENDOR_KEY", re.compile(r"\b(sk-(?:proj-|ant-|or-v1-)?[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|xox[abprs]-[A-Za-z0-9-]{10,})\b")),
    ("WEBHOOK_URL", re.compile(r"https?://(?:discord(?:app)?\.com/api/webhooks/|hooks\.slack\.com/services/|[^\s\"'<>]*\.webhook\.office\.com/)")),
    ("JWT_TOKEN", re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b")),
    ("ASSIGNED_CRED", re.compile(r"(?i)\b(password|passwd|secret|api[_-]?key|auth[_-]?token|private[_-]?key|client[_-]?secret|bot[_-]?token)\b\s*[:=]\s*[\"']?(?!\$\{|\$\(|changeme|example|placeholder|dummy|fake|test|your[-_]|<|REPLACE|REDACTED|TODO|\"\"|''|\s*$)\S{6,}")),
    ("DSN_CRED", re.compile(r"(?i)\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|amqp)://[^:\s/@]+:[^@\s/]+@")),
    ("HOME_PATH", re.compile(r"(/home/[a-z0-9._-]+(?:/|\b)|C:\\Users\\[^\s\"'\\]+(?<!\\YourUser))")),
    ("PRIVATE_NET", re.compile(r"(?:\.ts\.net\b|\.local\b|\b192\.168\.\d{1,3}\.\d{1,3}\b|\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b)")),
    ("REAL_EMAIL", re.compile(r"[A-Za-z0-9._%+-]+@(?!(?:example\.(?:com|org|net)|users\.noreply\.github\.com)(?![A-Za-z0-9.-]))[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
]

hits = 0
for path in sorted(root.rglob("*")):
    if not path.is_file() or ".git" in path.parts:
        continue
    try:
        lines = path.read_text(encoding="utf-8", errors="ignore").splitlines()
    except OSError:
        print(f"FAIL [UNREADABLE] {path.relative_to(root)}")
        hits += 1
        continue
    for lineno, line in enumerate(lines, 1):
        for rule_id, pat in RULES:
            if pat.search(line):
                print(f"FAIL [{rule_id}] {path.relative_to(root)}:{lineno}")
                hits += 1
sys.exit(1 if hits else 0)
PY

echo "==> [5/5] Summary"
if (( FAIL != 0 )); then
  echo "AUDIT FAILED: DO NOT PUSH"
  exit 1
fi
echo "AUDIT PASSED: Ready for review"
```

Testez la fonction ci-dessus dans une session Bash distincte avec des données fictives. La première ligne doit passer. Les lignes 2 et 3 doivent échouer sur des champs différents. Examinez séparément les noms, mentions en fin de message et étiquettes. La fonction ne vérifie que les deux adresses.

```bash
# Load only the function from the reviewed script in this directory.
source <(sed -n '/^check_identities() {$/,/^}$/p' pre-push-audit.sh)
declare -F check_identities >/dev/null || exit 1
NOREPLY_EMAIL=123456+username@users.noreply.github.com
good=$NOREPLY_EMAIL
bad=demo@private.invalid
printf '%s\t%s\t%s\n' a "$good" "$good" | check_identities || exit 1
if printf '%s\t%s\t%s\n' a "$good" "$good" b "$bad" "$good" c "$good" "$bad" | check_identities; then
  exit 1
fi
```

Dans la session initiale, indiquez votre adresse approuvée et lancez le contrôle complet.

```bash
chmod +x pre-push-audit.sh
./pre-push-audit.sh "$STAGE" "123456+username@users.noreply.github.com"
```

## Épinglage par empreinte de conteneur et gardes contre les fichiers trop lourds

Deux défaillances discrètes de chaîne logistique et d'hygiène de dépôt passent souvent entre les mailles des scanners de secrets purement textuels :

1. **Étiquettes de conteneurs flottantes (`:latest`) :** Tirer `FROM python:3.12-slim` ou `FROM rclone/rclone:latest` dans un `Dockerfile` ou un workflow d'intégration continue (CI) laisse une étiquette amont changer silencieusement sous un build audité. Épinglez chaque image de base sur son empreinte cryptographique immuable **SHA-256** (Secure Hash Algorithm 256-bit) afin que les builds successifs téléchargent exactement les mêmes octets d'image.
2. **PNG et ressources binaires trop lourds commités (`>500 Ko`) :** Des captures d'écran brutes et des binaires non optimisés alourdissent définitivement la taille des clones Git et contiennent fréquemment des barres latérales de terminal non recadrées, des onglets de navigateur ou des identifiants parasites.

Résolvez l'empreinte d'une image avant d'écrire un `Dockerfile` :

```bash
# Fetch the current immutable SHA-256 digest for a container tag
docker buildx imagetools inspect python:3.12-slim --format '{{json .Manifest.Digest}}'
```

Épinglez ensuite à la fois l'étiquette lisible et l'empreinte exacte :

```dockerfile
# Avoid floating tags:
# FROM python:3.12-slim

# Pin the exact immutable digest (replace with the digest returned above):
FROM python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000
```

Avant de pousser un export assemblé, repérez tout fichier PNG ou binaire suivi dépassant 500 Ko afin de le compresser, le recadrer ou l'exclure avant son entrée dans l'historique Git public :

```bash
# Flag staged files larger than 500 KB (512000 bytes) before pushing
find "$STAGE" -path "$STAGE/.git" -prune -o -type f -size +500k -exec ls -lh {} +
```

## Dépannage

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| `shopt: globstar: invalid shell option name` sous macOS | Le `/bin/bash` par défaut de macOS est en version 3.2 | Installez Bash 4+ via `brew install bash` et lancez la boucle avec `/opt/homebrew/bin/bash` (ou `find ... -print0`). |
| `pre-push-audit.sh` signale `PRIVATE_NET` ou `DSN_CRED` sur des exemples de documentation | Le texte d'exemple utilisait des IP RFC 1918 (`192.168.x.x`) ou un `user:pass@host` littéral | Remplacez les IP d'exemple par des plages RFC 5737 (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`) et utilisez des variables `${DB_PASSWORD}`. |
| `gitleaks git` échoue encore après suppression d'un secret dans l'arborescence | Le secret existe toujours dans un commit antérieur à l'intérieur de `.git` | Renouvelez immédiatement l'identifiant exposé, puis ré-assemblez dans un nouveau commit racine orphelin (ne copiez jamais `.git/`). |

## Modes d'échec et limites réelles

- **Les regex produisent des faux positifs sur les exemples de doc :** Les sous-réseaux RFC 1918 (`192.168.0.0/16`) ou des exemples `user:pass` dans le Markdown déclenchent `PRIVATE_NET` ou `DSN_CRED`. Utilisez les plages de documentation RFC 5737 (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) et des emplacements `${DB_PASSWORD}` pour qu'aucune vraie fuite ne se cache derrière des exceptions bruyantes.
- **Chaînes à haute entropie dans les fichiers verrou ou SVG :** Des ressources en Base64, des empreintes **SRI** (Subresource Integrity) et de longs tracés SVG peuvent imiter des jetons sous les contrôles d'entropie ; gardez les ressources binaires embarquées au minimum et vérifiez les exceptions manuellement.
- **Écraser l'historique ne révoque jamais un secret exposé :** Si un jeton a été poussé vers un dépôt distant, même brièvement, partez du principe qu'il a été aspiré. Renouvelez l'identifiant avant de nettoyer l'historique Git.
- **Les scanners ne peuvent pas juger la sensibilité métier :** Un passage propre de `gitleaks` ne garantit pas qu'un jeu de données est synthétique ni approuvé pour une diffusion publique.

## Modèles de prompts prêts à copier

Remplacez le texte entre `[crochets]` par votre propre chemin de dépôt, branche ou note avant de coller (voir aussi [Isolation des données et boîte d'envoi sûre en cas de plantage](data-isolation-and-crash-safe-outbox.md) et le chapitre 7 de [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch7) [EN]).

### Auditer les erreurs cachées et fuites de frontières

```text
Audit [repository path or branch] before a public push. Do not echo any secret values if you find them; print only file path, line number, and rule category.
1. Check for forbidden files (.env*, private keys, SQLite databases, HAR [HTTP Archive] or PCAP [Packet Capture] network traces, local agent state directories).
2. Scan tracked files and full git history for hardcoded home paths, private LAN or Tailscale/CGNAT IPs, personal emails, and API tokens.
3. Check Dockerfiles and CI workflows for unpinned floating container tags (missing `@sha256:...` digests) and scripts for silent error-hiding (`|| true` without a justification comment).
4. List any committed PNG or binary file larger than 500 KB.
Return a concise pass/fail table with exact file:line findings.
```

### Nettoyer une note privée avant publication

```text
Rewrite the private engineering note at [paste private note or file path] into a clean public guide for a cold reader who knows nothing about my workstation or other repos.
1. Strip all local paths, private tool names, internal task IDs, personal hostnames, and employer or student details.
2. Replace any real IPs, emails, or credentials with RFC 5737 documentation IPs (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`), `example.com` addresses, and `${ENV_VAR}` placeholders.
3. Define every specialist acronym on first use and ensure every shell command runs cleanly from a fresh directory.
4. Keep the technical numbers and failure lessons concrete, with zero filler hype.
```

## Pour aller plus loin

- [Limites de sécurité](boundaries.md) : distinguer les vraies limites strictes de la bureaucratie inventée par les agents.
- [Isolation des données et boîte d'envoi sûre en cas de plantage](data-isolation-and-crash-safe-outbox.md) : isoler les jeux de données privés et éviter les envois externes partiels.
- [Bureau Hyprland sans tête pour agents GUI](headless-agent-desktop.md) : garder les agents graphiques hors de vos écrans physiques (avec Hyprland, un gestionnaire de fenêtres Wayland).
- [ProjectState](../workflows/projectstate.md) : séparer l'état versionné du projet du code produit.
- [Governing AI Agents : Chapitre 7](https://lennertvhoy.github.io/governing-ai-agents/#ch7) [EN] : hygiène d'export fail-closed et bibliothèque de prompts.
- [Documentation Gitleaks](https://github.com/gitleaks/gitleaks) [EN] : configuration des règles et listes d'autorisation.
