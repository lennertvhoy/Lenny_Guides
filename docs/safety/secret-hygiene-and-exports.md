---
title: Keep secrets out of a public GitHub release
description: Prepare a first public GitHub release from approved files, check image metadata and stop the export if a required check fails.
---

# Keep secrets out of a public GitHub release { #fail-closed-public-exports-secret-hygiene }

Deleting a password from a file leaves it in earlier Git commits. For a first public release on GitHub, copy only approved files into a clean folder and start with a single commit that has no parent. Check the files and hidden image metadata. Block publication unless every required check passes.

!!! info "Required CLI tools"
    - **Core export & audit:** `git`, `rsync`, **`gitleaks`** (a fast secret-scanning CLI), `python3`, and Bash 4+ (on macOS, install Bash 4+ via `brew install bash` because Apple ships Bash 3.2, which lacks `shopt -s globstar` used in Section 2).
    - **Optional image & screenshot scrubbing:** **`exiftool`** (a metadata reader/stripper) or ImageMagick `mogrify`, plus **`tesseract`** (an open-source OCR, or optical character recognition, engine) if your repository includes screenshots or images.

## Problem

Running `git push` straight from a private working repository onto public GitHub routinely leaks things you never meant to ship:

- **Committed secrets and `.env` slips:** Even if `.env` is ignored today, older commits, fixtures, or `*.sqlite` files often retain real API keys, webhooks, or passwords.
- **Dirty Git metadata:** Local commit histories expose personal email addresses, internal hostnames, and automated agent trailers (`Co-authored-by: <local-agent>@localhost`).
- **Leaked network and filesystem context:** Hardcoded paths (`/home/<user>/...`), **Tailscale** (an encrypted WireGuard-based mesh VPN) / **CGNAT** (Carrier-Grade NAT, `100.64.0.0/10`) addresses, private **LAN** (local area network) subnets, and internal domains sit inside scripts, comments, and logs.
- **Hidden binary metadata:** Screenshots hold PNG **`tEXt` chunks** (embedded text metadata blocks) or visible terminal text; `.pptx` and `.docx` files embed author names, company fields, and speaker notes; JPEGs carry EXIF camera and GPS tags.

Blocklisting files inside a live working checkout is fragile. One missed file or forgotten commit exposes everything.

## What actually works

Build public releases **fail-closed** in a separate staging directory: copy only reviewed files into a clean folder, squash history into a fresh orphan root commit under your GitHub noreply identity, strip binary metadata, and block the push unless every automated gate exits `0`.

```mermaid
flowchart LR
    A["Private Working Repo<br/>(full history, .env, local paths)"] -->|"Allowlist copy<br/>(exclude .git/ & runtime state)"| B["Clean Staging Dir"]
    B -->|"Strip EXIF/tEXt & XML props<br/>Scrub paths, IPs, emails"| C["Sanitized Tree"]
    C -->|"git init -b main<br/>noreply identity, 1 root commit"| D["Orphan-Root Repo"]
    D -->|"Pre-push audit script<br/>(gitleaks + regex + git log)"| E{"Exit code 0?"}
    E -- "Yes" --> F["Safe to push public"]
    E -- "No (any hit)" --> G["BLOCKED: Fix & re-stage"]
```

### Core rules of the pipeline

1. **Never copy `.git/` into a fresh public export.** Start with an orphan root commit (`git init -b main`). If an existing public repository already has external forks, stars, or release tags, preserve its public history and land sanitized additive commits instead, unless a confirmed secret leak requires a full history purge and credential rotation.
2. **Use a GitHub noreply commit identity.** Set author and committer email to `<id>+<username>@users.noreply.github.com` (from GitHub Settings -> Emails) and strip local `Co-authored-by:` trailers.
3. **Separate operational state from product code.** Exclude `.env`, `.env.*` (keeping only placeholder-only `.env.example`), private keys (`*.pem`, `*.key`, `*.p12`), databases (`*.sqlite*`, `*.db`), and internal agent state (`WORKLOG.md`, `STATE.yaml`, `.claude/`, `.opencode/`, `evidence/`) unless the repo itself is a public state-management template.
4. **Scrub images and rich documents.** Strip EXIF/PNG `tEXt` chunks before staging, OCR screenshots to catch stray tokens or hostnames in terminal captures, and inspect `.docx`/`.pptx`/`.xlsx`/`.pdf` XML properties (`author`, `lastModifiedBy`, `company`, speaker notes).
5. **Preserve existing licenses and attributions.** Never overwrite copyleft (`AGPL-3.0`, `GPL-3.0`), custom, or third-party copyright notices with a generic `MIT` file.
6. **Fail closed on audit output.** When a scan flags a hit, print only the file path, line number, and rule ID; never echo matched secret values into logs or terminal transcripts.

## Config and commands

### 1. Stage a clean orphan-root release (allowlist copy + fail-closed exclusions)

Write an explicit allowlist of top-level paths you want to publish (so untracked scratch folders and private notes are never copied), then apply matching safety exclusions aligned with Rule #3 and Audit Check #3 below (notice `--include='.env.example'` comes before `--exclude='.env.*'`):

Use a fresh Bash session. Review entire listed subtrees, including hidden files. This example assumes a new export with one approved address. For existing projects, preserve attribution and check each field against the full list of approved contributors.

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

### 2. Strip image EXIF/tEXt chunks and OCR-check screenshots

Enable `shopt -s globstar nullglob` in Bash so `**/*.{png,jpg,jpeg}` scans every nested folder in the staged tree:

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

Inspect the images yourself, verify remaining metadata with `exiftool` and review the file list. Only then make the first local commit. Keep the audit script outside the export.

```bash
git -C "$STAGE" add -A
git -C "$STAGE" diff --cached --stat
# Review the staged content before continuing.
git -C "$STAGE" commit -m "Initial public release"
cd "$EXPORT"
```

### 3. Copy-paste pre-push audit script

Save this as `pre-push-audit.sh`, run it against your staged repository, and treat any non-zero exit as a hard publish block. It uses generic patterns and prints rule IDs rather than raw secret strings:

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

Test the function above in a separate Bash session with synthetic Git rows. The first must pass. The mixed rows must fail on lines 2 and 3. Check names, message trailers and tags separately. The address check covers only the two raw email fields.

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

In the original shell, substitute your approved address and run the complete audit.

```bash
chmod +x pre-push-audit.sh
./pre-push-audit.sh "$STAGE" "123456+username@users.noreply.github.com"
```

## Container Digest Pinning and Oversized Asset Guards

Two quiet supply-chain and repository-hygiene failures often slip past text-only secret scanners:

1. **Floating container tags (`:latest`):** Pulling `FROM python:3.12-slim` or `FROM rclone/rclone:latest` in a `Dockerfile` or Continuous Integration (CI) workflow lets an upstream tag silently change underneath an audited build. Pin every base image to its immutable **SHA-256** (Secure Hash Algorithm 256-bit) cryptographic digest so repeated builds pull the exact same image bytes.
2. **Oversized committed PNGs and binary assets (`>500 KB`):** Raw screenshots and unoptimized binaries permanently bloat Git clone sizes and frequently contain uncropped terminal sidebars, browser tabs, or stray identifiers.

Resolve an image digest before writing a `Dockerfile`:

```bash
# Fetch the current immutable SHA-256 digest for a container tag
docker buildx imagetools inspect python:3.12-slim --format '{{json .Manifest.Digest}}'
```

Then pin both the human-readable tag and the exact digest:

```dockerfile
# Avoid floating tags:
# FROM python:3.12-slim

# Pin the exact immutable digest (replace with the digest returned above):
FROM python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000
```

Before pushing a staged export, flag any tracked PNG or binary asset larger than 500 KB so you can compress, crop, or exclude it before it enters public Git history:

```bash
# Flag staged files larger than 500 KB (512000 bytes) before pushing
find "$STAGE" -path "$STAGE/.git" -prune -o -type f -size +500k -exec ls -lh {} +
```

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `shopt: globstar: invalid shell option name` on macOS | macOS default `/bin/bash` is version 3.2 | Install Bash 4+ via `brew install bash` and run the loop with `/opt/homebrew/bin/bash` (or `find ... -print0`). |
| `pre-push-audit.sh` flags `PRIVATE_NET` or `DSN_CRED` on documentation examples | Example prose used RFC 1918 IPs (`192.168.x.x`) or literal `user:pass@host` | Replace example IPs with RFC 5737 ranges (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`) and use `${DB_PASSWORD}` placeholders. |
| `gitleaks git` fails even after deleting a secret from the working tree | The secret still exists in an earlier commit inside `.git` | Rotate the leaked credential immediately, then re-stage into a fresh orphan root commit (never copy `.git/`). |

## Failure modes and honest limits

- **Regexes produce false positives on doc examples:** RFC 1918 subnets (`192.168.0.0/16`) or `user:pass` examples in Markdown trigger `PRIVATE_NET` or `DSN_CRED`. Use RFC 5737 documentation ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) and `${DB_PASSWORD}` placeholders so real leaks never hide behind noisy exceptions.
- **High-entropy strings in lockfiles or SVGs:** Base64 assets, **SRI** (Subresource Integrity) hashes, and long SVG paths can mimic tokens under entropy checks; keep bundled binary assets minimal and inspect exceptions manually.
- **Squashing history never revokes a leaked secret:** If a token was ever pushed to a remote, even briefly, assume it was scraped. Rotate the credential before cleaning Git history.
- **Scanners cannot judge business sensitivity:** A clean `gitleaks` run does not verify that a dataset is synthetic or approved for public release.

## Copy-Paste Prompt Templates

Replace the text inside `[square brackets]` with your own repository path, branch, or note before pasting (see also [Data Isolation & Crash-Safe Outbox](data-isolation-and-crash-safe-outbox.md) and Chapter 7 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch7)).

### Audit Hidden Errors & Boundary Leaks

```text
Audit [repository path or branch] before a public push. Do not echo any secret values if you find them; print only file path, line number, and rule category.
1. Check for forbidden files (.env*, private keys, SQLite databases, HAR [HTTP Archive] or PCAP [Packet Capture] network traces, local agent state directories).
2. Scan tracked files and full git history for hardcoded home paths, private LAN or Tailscale/CGNAT IPs, personal emails, and API tokens.
3. Check Dockerfiles and CI workflows for unpinned floating container tags (missing `@sha256:...` digests) and scripts for silent error-hiding (`|| true` without a justification comment).
4. List any committed PNG or binary file larger than 500 KB.
Return a concise pass/fail table with exact file:line findings.
```

### Scrub Private Note for Publication

```text
Rewrite the private engineering note at [paste private note or file path] into a clean public guide for a cold reader who knows nothing about my workstation or other repos.
1. Strip all local paths, private tool names, internal task IDs, personal hostnames, and employer or student details.
2. Replace any real IPs, emails, or credentials with RFC 5737 documentation IPs (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`), `example.com` addresses, and `${ENV_VAR}` placeholders.
3. Define every specialist acronym on first use and ensure every shell command runs cleanly from a fresh directory.
4. Keep the technical numbers and failure lessons concrete, with zero filler hype.
```

## Further reading

- [Safety Boundaries](boundaries.md): separating hard safety limits from agent red tape.
- [Data Isolation & Crash-Safe Outbox](data-isolation-and-crash-safe-outbox.md): isolating private datasets and preventing partial external sends.
- [Headless Hyprland Desktop for GUI Agents](headless-agent-desktop.md): keeping GUI agents off your live screens (using Hyprland, a Wayland tiling window manager).
- [ProjectState](../workflows/projectstate.md): separating versioned project state from product code.
- [Governing AI Agents: Chapter 7](https://lennertvhoy.github.io/governing-ai-agents/#ch7): fail-closed export hygiene and prompt library.
- [Gitleaks documentation](https://github.com/gitleaks/gitleaks): rule configuration and allowlists.
