# Fail-Closed Public Exports & Secret Hygiene

Sanitizing a private working repository into a clean public GitHub release by staging allowlisted files into an orphan root commit, scrubbing secrets and metadata, and running a fail-closed pre-push audit.

## Problem

Running `git push` directly from a private workstation repository onto public GitHub almost always leaks things you did not intend to publish:

- **Committed secrets and `.env` slips:** Even if `.env` is in `.gitignore` today, old commits, test fixtures, or `*.sqlite` databases often retain real API keys, webhook URLs, or passwords.
- **Dirty Git metadata:** Local commit histories regularly expose personal email addresses, internal hostnames, and automated agent trailers (`Co-authored-by: <local-agent>@localhost`).
- **Leaked network and filesystem context:** Hardcoded paths (`/home/<user>/...`), Tailscale/CGNAT addresses, private LAN subnets, and internal domain names sit inside scripts, comments, and logs.
- **Hidden binary metadata:** Screenshots carry PNG `tEXt` chunks, window titles, or terminal text; `.pptx` and `.docx` files embed author names, company properties, and speaker notes; JPEGs carry EXIF device and GPS tags.

Blocklisting files inside your working checkout is fragile—one missed file or forgotten commit exposes everything.

## What actually works

Build public releases **fail-closed** in a separate staging directory: copy only explicitly reviewed files into a clean folder, squash history into a fresh orphan root commit under your GitHub noreply identity, strip binary metadata, and block the push unless every automated gate exits `0`.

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

1. **Never copy `.git/` into a fresh public export.** Start with an orphan root commit (`git init -b main`). *Exception:* If an existing public repository already has external forks, stars, or release tags, preserve its public history and land sanitized additive commits instead—unless a confirmed secret leak requires a full history purge and credential rotation.
2. **Use a GitHub noreply commit identity.** Set both author and committer email to `<id>+<username>@users.noreply.github.com` (found in GitHub Settings → Emails) and strip any `Co-authored-by:` or `Signed-off-by:` trailers referencing local tools or personal emails.
3. **Separate operational state from product code.** Exclude `.env`, `.env.*` (keep only placeholder-only `.env.example`), private keys (`*.pem`, `*.key`, `*.p12`), databases (`*.sqlite*`, `*.db`), and internal agent state (`WORKLOG.md`, `STATE.yaml`, `.claude/`, `.opencode/`, `evidence/`) unless the repo itself is a public state-management template.
4. **Scrub images and rich documents.** Strip EXIF/PNG `tEXt` chunks before staging, OCR screenshots to catch visible tokens or hostnames in terminal captures, and inspect `.docx`/`.pptx`/`.xlsx`/`.pdf` XML properties (`author`, `lastModifiedBy`, `company`, speaker notes).
5. **Preserve existing licenses and attributions.** Never blindly overwrite copyleft (`AGPL-3.0`, `GPL-3.0`), custom, or third-party copyright notices with a generic `MIT` file.
6. **Fail closed on audit output.** When the audit detects a match, log only the file path, line number, and rule name—never print the matched secret value into logs or terminal transcripts.

## Config and commands

### 1. Stage a clean orphan-root release

Copy allowlisted files into a staging directory (never `.git/`), enforce `.gitignore`, and commit with your GitHub noreply identity:

```bash
SRC=~/Projects/<repo>
STAGE=/tmp/public-stage/<repo>
rm -rf "$STAGE"
mkdir -p "$STAGE"

# Copy tracked/reviewed source without .git or local secret/runtime dirs
rsync -av \
  --exclude='.git/' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='!.env.example' \
  --exclude='*.pem' \
  --exclude='*.key' \
  --exclude='*.sqlite*' \
  --exclude='.worktrees/' \
  --exclude='evidence/' \
  "$SRC/" "$STAGE/"

cd "$STAGE"
git init -b main
git config user.name "<Your Public Name>"
git config user.email "<id>+<username>@users.noreply.github.com"
git add -A
git commit -m "Initial public release"
```

### 2. Strip image EXIF/tEXt chunks and OCR-check screenshots

Remove embedded camera, software, and text metadata from images, and scan screenshots for leaked terminal text before committing:

```bash
# Strip all EXIF / XMP / PNG tEXt metadata in-place (requires exiftool or imagemagick)
find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) \
  -exec exiftool -overwrite_original -all= {} +

# Optional fallback with ImageMagick:
# find "$STAGE" -type f \( -iname '*.png' -o -iname '*.jpg' \) -exec mogrify -strip {} +

# OCR scan screenshots for stray hostnames, tokens, or emails
for img in "$STAGE"/docs/**/*.png; do
  [ -f "$img" ] || continue
  tesseract "$img" stdout 2>/dev/null | grep -iE '(@|sk-|ghp_|token|password|192\.168\.)' && echo "CHECK OCR: $img"
done
```

### 3. Copy-pasteable pre-push audit script

Save this as `pre-push-audit.sh`, run it against your staged repository, and treat any non-zero exit as a hard publish block. It uses generic patterns only and prints rule IDs rather than raw secret strings:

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
  echo "AUDIT FAILED — DO NOT PUSH"
  exit 1
fi
echo "AUDIT PASSED — Ready for review"
```

Run it against the staged export:

```bash
chmod +x pre-push-audit.sh
./pre-push-audit.sh /tmp/public-stage/<repo> "<id>+<username>@users.noreply.github.com"
```

## Failure modes and honest limits

- **Regexes produce false positives on documentation examples.** RFC 1918 subnets (`192.168.0.0/16`) inside networking guides or `user:pass` examples in Markdown will trigger `PRIVATE_NET` or `DSN_CRED`. Replace example IPs with RFC 5737 documentation ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) and use `${DB_PASSWORD}` in example URIs so real leaks never hide behind noisy exceptions.
- **High-entropy strings in lockfiles or SVGs.** Base64 assets, SRI integrity hashes, and long SVG `<path>` coordinates can mimic tokens under naive entropy checks; keep binary/bundled assets minimal and inspect unknown blobs manually.
- **Squashing history does not revoke an already-leaked secret.** If a token was ever pushed to a remote—even briefly—assume it was scraped. Rotate the credential immediately before cleaning Git history.
- **Automated scanners cannot judge business sensitivity or client context.** A clean `gitleaks` run does not verify that a dataset is synthetic or that an employer granted permission to publish a case study.

## Further reading

- [Boundaries: Real Hard Limits vs. Fake Red Tape](./boundaries.md) — keeping `.env` out of Git and separating hard safety limits from agent red tape.
- [Headless Agent Desktop Isolation](./headless-agent-desktop.md) — preventing GUI agents from capturing or exposing your live desktop windows.
- [ProjectState](../workflows/projectstate.md) — separating versioned project governance files from public product code.
- [Gitleaks documentation](https://github.com/gitleaks/gitleaks) — rule configuration and custom allowlists.
