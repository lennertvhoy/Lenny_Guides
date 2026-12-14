---
title: Publieke exports die falen bij twijfel en omgaan met geheimen
description: Schoon een privérepo op tot een propere publieke GitHub-release door goedgekeurde bestanden te verzamelen in een losse rootcommit, geheimen en beeldmetadata te strippen en een strikt blokkerende audit te draaien.
lang: nl
---

# Publieke exports die falen bij twijfel en omgaan met geheimen

Een privé-werkrepository opschonen tot een schone publieke GitHub-release door goedgekeurde bestanden te verzamelen in een **wees-rootcommit** (een verse commit zonder voorgeschiedenis), geheimen en binaire metadata te strippen en voor elke push een audit te draaien die bij twijfel meteen blokkeert.

!!! info "Benodigde CLI-tools"
    - **Kern voor export en audit:** `git`, `rsync`, **`gitleaks`** (een snelle CLI-scanner voor geheimen), `python3` en Bash 4+ (op macOS installeer je Bash 4+ via `brew install bash`, want Apple levert Bash 3.2 mee en die mist `shopt -s globstar` uit sectie 2).
    - **Optioneel voor afbeeldingen en screenshots:** **`exiftool`** (een lezer en verwijderaar van metadata) of ImageMagick `mogrify`, plus **`tesseract`** (een open-source OCR-engine voor optische tekenherkenning) als je repo screenshots of afbeeldingen bevat.

## Probleem

`git push` rechtstreeks vanuit een privé-werkrepository naar publiek GitHub draaien lekt bijna onvermijdelijk zaken die nooit bedoeld waren om uit te lekken:

- **Gecommitte geheimen en vergeten `.env`-bestanden:** Zelfs als `.env` vandaag genegeerd wordt, bewaren oudere commits, testfixtures of `*.sqlite`-bestanden vaak echte API-sleutels, webhooks of wachtwoorden.
- **Vervuilde Git-metadata:** Lokale commitgeschiedenis geeft persoonlijke e-mailadressen, interne hostnamen en automatische agenttrailers (`Co-authored-by: <local-agent>@localhost`) prijs.
- **Gelekte netwerk- en bestandssysteemgegevens:** Hardgecodeerde paden (`/home/<user>/...`), **Tailscale**- (een versleuteld WireGuard mesh-VPN) / **CGNAT**-adressen (Carrier-Grade NAT, `100.64.0.0/10`), privé-**LAN**-subnetten (local area network) en interne domeinen zitten verstopt in scripts, commentaren en logs.
- **Verborgen binaire metadata:** Screenshots bevatten PNG-**`tEXt`-chunks** (ingebedde tekstblokken met metadata) of leesbare terminaltekst; `.pptx`- en `.docx`-bestanden bevatten auteursnamen, bedrijfsvelden en sprekersnotities; JPEG's dragen EXIF-camera- en GPS-tags mee.

Bestanden blokkeren op een zwarte lijst binnen een levende werkmap is broos. Eén gemist bestand of vergeten commit legt alles bloot.

## Wat in de praktijk werkt

Bouw publieke releases **fail-closed** (blokkeren bij elke verdachte vondst) in een aparte verzamelmap: kopieer enkel nagekeken bestanden naar een schone map, pers de geschiedenis samen tot één verse wees-rootcommit onder je GitHub noreply-identiteit, strip binaire metadata en blokkeer de push tenzij elke geautomatiseerde controle afsluit met exitcode `0`.

```mermaid
flowchart LR
    A["Privé-werkrepo<br/>(volledige historie, .env, lokale paden)"] -->|"Allowlist-kopie<br/>(zonder .git/ & runtimestatus)"| B["Schone verzamelmap"]
    B -->|"Strip EXIF/tEXt & XML-velden<br/>Schoon paden, IP's, e-mails op"| C["Opgeschoonde boom"]
    C -->|"git init -b main<br/>noreply-identiteit, 1 rootcommit"| D["Repo met wees-rootcommit"]
    D -->|"Pre-push auditscript<br/>(gitleaks + regex + git log)"| E{"Exitcode 0?"}
    E -- "Ja" --> F["Veilig voor publieke push"]
    E -- "Nee (elke treffer)" --> G["GEBLOKKEERD: Fix & verzamel opnieuw"]
```

### Kernregels van de pipeline

1. **Kopieer nooit `.git/` naar een verse publieke export.** Begin met één wees-rootcommit (`git init -b main`). Heeft een bestaande publieke repository al externe forks, stars of releasetags, bewaar dan haar publieke historie en voeg opgeschoonde commits toe, tenzij een bevestigd geheimlek een volledige geschiedenispuring en rotatie van sleutels afdwingt.
2. **Gebruik een GitHub noreply-commitidentiteit.** Zet auteur- en committer-e-mail op `<id>+<username>@users.noreply.github.com` (uit GitHub Settings -> Emails) en strip lokale `Co-authored-by:`-trailers.
3. **Scheid operationele status van productcode.** Sluit `.env`, `.env.*` (en houd alleen `.env.example` met nepwaarden over), privésleutels (`*.pem`, `*.key`, `*.p12`), databases (`*.sqlite*`, `*.db`) en interne agentstatus (`WORKLOG.md`, `STATE.yaml`, `.claude/`, `.opencode/`, `evidence/`) uit, tenzij de repo zelf een publieke statusbeheer-template is.
4. **Schoon afbeeldingen en rijke documenten op.** Strip EXIF- en PNG-`tEXt`-chunks voor het verzamelen, draai OCR op screenshots om verdwaalde tokens of hostnamen in terminalopnames te vangen en controleer `.docx`/`.pptx`/`.xlsx`/`.pdf` XML-eigenschappen (`author`, `lastModifiedBy`, `company`, sprekersnotities).
5. **Respecteer bestaande licenties en naamsvermeldingen.** Overschrijf nooit copyleft-licenties (`AGPL-3.0`, `GPL-3.0`), maatwerklicenties of auteursrechten van derden met een generiek `MIT`-bestand.
6. **Blokkeer en verberg waarden bij uitvoer.** Vindt een scan een treffer, print dan enkel het bestandspad, het regelnummer en het regel-ID; echo nooit gevonden geheimwaarden in logs of terminaluitvoer.

## Configuratie en commando's

### 1. Verzamel een schone release vanuit een wees-rootcommit (allowlist-kopie + uitsluitingen)

Schrijf een expliciete allowlist van toppaden die je wil publiceren (zodat niet-getrackte kladmappen en privénotities nooit meegekopieerd worden), en pas daarna bijpassende veiligheidsuitsluitingen toe in lijn met Regel #3 en Auditcontrole #3 hieronder (merk op dat `--include='.env.example'` vóór `--exclude='.env.*'` staat):

```bash
REPO_NAME="my-project"
SRC="$HOME/Projects/$REPO_NAME"
STAGE="/tmp/public-stage/$REPO_NAME"
rm -rf "$STAGE"
mkdir -p "$STAGE"

# Explicit allowlist of reviewed public paths (edit to match your repo)
cat <<'EOF' > /tmp/export-allowlist.txt
README.md
LICENSE
.env.example
src/
docs/
tests/
EOF

# Copy only allowlisted paths while also excluding secrets, keys, DBs, and agent state
rsync -av \
  --files-from=/tmp/export-allowlist.txt \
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

cd "$STAGE"
git init -b main
git config user.name "<Your Public Name>"
git config user.email "<id>+<username>@users.noreply.github.com"
git add -A
git commit -m "Initial public release"
```

### 2. Strip EXIF/tEXt-chunks uit afbeeldingen en OCR-scan screenshots

Schakel `shopt -s globstar nullglob` in Bash in zodat `**/*.{png,jpg,jpeg}` elke onderliggende map in de verzamelboom scant:

```bash
# Strip all EXIF / XMP / PNG tEXt metadata in-place (requires exiftool or imagemagick)
find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) \
  -exec exiftool -overwrite_original -all= {} +

# Optional fallback with ImageMagick:
# find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) -exec mogrify -strip {} +

# OCR scan all staged screenshots recursively for stray hostnames, tokens, or emails
shopt -s globstar nullglob
for img in "$STAGE"/**/*.{png,jpg,jpeg}; do
  [ -f "$img" ] || continue
  tesseract "$img" stdout 2>/dev/null | grep -iE '(@|sk-|ghp_|token|password|192\.168\.)' && echo "CHECK OCR: $img"
done
```

### 3. Kopieerklaar pre-push auditscript

Bewaar dit als `pre-push-audit.sh`, draai het tegen je verzamelde repository en beschouw elke exitcode ongelijk aan nul als een harde publicatieblokkade. Het gebruikt algemene patronen en print regel-ID's in plaats van ruwe geheime strings:

```bash
#!/usr/bin/env bash
set -euo pipefail

REPO="${1:-.}"
NOREPLY_EMAIL="${2:-users.noreply.github.com}"
FAIL=0

echo "==> [1/5] Scanning git history and working tree with gitleaks"
gitleaks git --source "$REPO" --redact --verbose || FAIL=1
gitleaks dir "$REPO" --redact --verbose || FAIL=1

echo "==> [2/5] Checking git identity, branches, and tags"
BAD_AUTHORS=$(git -C "$REPO" log --all --format='%H %ae %ce' | grep -v "$NOREPLY_EMAIL" || true)
if [[ -n "$BAD_AUTHORS" ]]; then
  echo "FAIL [GIT_IDENTITY]: Found non-noreply commit email(s):"
  echo "$BAD_AUTHORS"
  FAIL=1
fi
git -C "$REPO" branch -a
git -C "$REPO" tag -l

echo "==> [3/5] Checking forbidden filenames"
BAD_FILES=$(find "$REPO" -path "$REPO/.git" -prune -o \
  \( -name '.env' -o \( -name '.env.*' ! -name '.env.example' ! -name '.env.template' ! -name '.env.sample' \) \
     -o -name '*.pem' -o -name '*.key' -o -name '*.p12' -o -name '*.pfx' \
     -o -name '*.kdbx' -o -name 'id_rsa*' -o -name 'id_ed25519*' \
     -o -name '*.sqlite' -o -name '*.sqlite3' -o -name '*.har' -o -name '*.pcap*' \) -print)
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
    ("REAL_EMAIL", re.compile(r"[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)|users\.noreply\.github\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
]

hits = 0
for path in sorted(root.rglob("*")):
    if not path.is_file() or ".git" in path.parts:
        continue
    try:
        lines = path.read_text(encoding="utf-8", errors="ignore").splitlines()
    except OSError:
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

Draai het op de verzamelde export:

```bash
chmod +x pre-push-audit.sh
REPO_NAME="my-project"
./pre-push-audit.sh "/tmp/public-stage/$REPO_NAME" "123456+username@users.noreply.github.com"
```

## Containerdigests vastpinnen en te grote bestanden bewaken

Twee stille fouten in de toeleveringsketen en repozorg glippen vaak langs tekstgebaseerde secret-scanners:

1. **Zwevende containertags (`:latest`):** `FROM python:3.12-slim` of `FROM rclone/rclone:latest` opnemen in een `Dockerfile` of Continuous Integration (CI)-workflow laat een brontag geruisloos veranderen onder een gecontroleerde build. Pin elk basisimage vast op zijn onveranderlijke **SHA-256** cryptografische digest (Secure Hash Algorithm 256-bit) zodat herhaalde builds exact dezelfde imagebytes binnenhalen.
2. **Te grote gecommitte PNG's en binaire bestanden (`>500 KB`):** Ruwe screenshots en niet-geoptimaliseerde binaire bestanden blazen Git-clones blijvend op en bevatten vaak ongeknipte zijbalken, browsertabbladen of verdwaalde identifiers.

Zoek de digest van een image op voordat je een `Dockerfile` schrijft:

```bash
# Fetch the current immutable SHA-256 digest for a container tag
docker buildx imagetools inspect python:3.12-slim --format '{{json .Manifest.Digest}}'
```

Pin daarna zowel de leesbare tag als de exacte digest:

```dockerfile
# Avoid floating tags:
# FROM python:3.12-slim

# Pin the exact immutable digest (replace with the digest returned above):
FROM python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000
```

Signaleer voor je een verzamelde export pusht elke getrackte PNG of binair bestand groter dan 500 KB zodat je het kan comprimeren, bijsnijden of uitsluiten voordat het publieke Git-geschiedenis ingaat:

```bash
# Flag staged files larger than 500 KB (512000 bytes) before pushing
find "$STAGE" -path "$STAGE/.git" -prune -o -type f -size +500k -exec ls -lh {} +
```

## Probleemoplossing

| Symptoom | Waarschijnlijke oorzaak | Oplossing |
| :--- | :--- | :--- |
| `shopt: globstar: invalid shell option name` op macOS | Standaard `/bin/bash` op macOS is versie 3.2 | Installeer Bash 4+ via `brew install bash` en draai de lus met `/opt/homebrew/bin/bash` (of `find ... -print0`). |
| `pre-push-audit.sh` markeert `PRIVATE_NET` of `DSN_CRED` op documentatievoorbeelden | Voorbeeldtekst gebruikt RFC 1918-IP's (`192.168.x.x`) of letterlijk `user:pass@host` | Vervang voorbeeld-IP's door RFC 5737-reeksen (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`) en gebruik `${DB_PASSWORD}`-plaatsaanduiders. |
| `gitleaks git` faalt zelfs nadat je een geheim uit de werkmap wiste | Het geheim zit nog in een eerdere commit binnen `.git` | Roteer de gelekte sleutel onmiddellijk en verzamel opnieuw naar een verse wees-rootcommit (kopieer nooit `.git/`). |

## Faalwijzen en eerlijke grenzen

- **Regexes geven valse alarmen op docvoorbeelden:** RFC 1918-subnetten (`192.168.0.0/16`) of `user:pass`-voorbeelden in Markdown triggeren `PRIVATE_NET` of `DSN_CRED`. Gebruik RFC 5737-documentatiereeksen (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) en `${DB_PASSWORD}`-plaatsaanduiders zodat echte lekken nooit schuilgaan achter ruis.
- **Strings met hoge entropie in lockfiles of SVG's:** Base64-assets, **SRI**-hashes (Subresource Integrity) en lange SVG-paden kunnen op tokens lijken voor entropiechecks; houd meegeleverde binaire bestanden minimaal en keur uitzonderingen handmatig.
- **Geschiedenis samendrukken trekt een gelekt geheim nooit in:** Werd een token ooit naar een remote gepusht, al was het maar even, ga er dan van uit dat het geschraapt is. Roteer de sleutel voordat je de Git-geschiedenis opkuist.
- **Scanners beoordelen geen vertrouwelijkheid:** Een schone `gitleaks`-run bewijst niet dat een dataset synthetisch is of vrijgegeven mag worden voor publieke publicatie.

## Kopieerklare prompttemplates

Vervang de tekst tussen `[vierkante haken]` door je eigen repopad, branch of notitie voor je plakt (zie ook [Data-isolatie en crashbestendige outbox](data-isolation-and-crash-safe-outbox.md) en hoofdstuk 7 van [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch7) `[EN]`).

### Audit op verborgen fouten en grenslekken

```text
Audit [repositorypad of branch] voor een publieke push. Echo nooit geheime waarden als je er vindt; print alleen bestandspad, regelnummer en regelcategorie.
1. Controleer op verboden bestanden (.env*, privésleutels, SQLite-databases, HAR- [HTTP Archive] of PCAP-netwerktraces [Packet Capture], lokale agent-statusmappen).
2. Scan getrackte bestanden en volledige git-historie op hardgecodeerde homepaden, privé-LAN- of Tailscale/CGNAT-IP's, persoonlijke e-mails en API-tokens.
3. Check Dockerfiles en CI-workflows op zwevende containertags zonder `@sha256:...`-digest en scripts op stil foutverbergen (`|| true` zonder toelichtend commentaar).
4. Lijst elk gecommit PNG- of binair bestand groter dan 500 KB op.
Geef een beknopte geslaagd/gefaald-tabel terug met exacte bestand:regel-bevindingen.
```

### Privénotitie opschonen voor publicatie

```text
Herschrijf de privé-ingenieursnotitie op [plak privénotitie of bestandspad] tot een heldere publieke gids voor een onbekende lezer zonder voorkennis van mijn werkstation of andere repo's.
1. Strip alle lokale paden, namen van privétools, interne taak-ID's, persoonlijke hostnamen en werkgevers- of leerlinggegevens.
2. Vervang alle echte IP's, e-mails of sleutels door RFC 5737-documentatie-IP's (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`), `example.com`-adressen en `${ENV_VAR}`-plaatsaanduiders.
3. Leg elk specialistisch acroniem uit bij eerste gebruik en zorg dat elk shellcommando schoon draait vanuit een verse map.
4. Houd de technische cijfers en lessen uit fouten concreet, zonder lege hype.
```

## Verder lezen

- [Veiligheidsgrenzen](boundaries.md): harde veiligheidsgrenzen scheiden van agentbureaucratie.
- [Data-isolatie en crashbestendige outbox](data-isolation-and-crash-safe-outbox.md): privédatasets isoleren en onvolledige externe verzendingen voorkomen.
- [Headless Hyprland-desktop voor GUI-agents](headless-agent-desktop.md): GUI-agents van je echte schermen houden (via Hyprland, een Wayland-vensterbeheerder).
- [ProjectState](../workflows/projectstate.md): geversioneerde projectstatus scheiden van productcode.
- [Governing AI Agents: Chapter 7](https://lennertvhoy.github.io/governing-ai-agents/#ch7) `[EN]`: exportregels die falen bij twijfel en promptbibliotheek.
- [Gitleaks documentatie](https://github.com/gitleaks/gitleaks) `[EN]`: regelconfiguratie en allowlists.
