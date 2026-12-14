---
title: Parallel Git Merges, Safe Quarantine, and Crash Logs
description: Merge parallel agent branches inside the Git object store with compare-and-swap safety, quarantine 30-day untouched scripts with auto-restoring tripwires, and capture OOM and crash logs.
---

# Parallel Git Merges, Safe Quarantine, and Crash Logs

Keep your active Git working tree clean while multiple AI agents ship code in parallel, prune stale scripts and container images without breaking forgotten jobs, and log silent OS kills so background failures leave a clear trail.

!!! info "Scope and prerequisites"
    - **Git merge and quarantine scripts:** Git 2.38+ (required for `git merge-tree --write-tree`), Bash 4+, and Python 3.11+ with SQLite. Works on Linux, macOS, and Windows via WSL (Windows Subsystem for Linux).
    - **macOS Bash note:** macOS ships Bash 3.2, which lacks `mapfile`. Install Bash 4+ via Homebrew (`brew install bash`) and ensure `/opt/homebrew/bin` (or `/usr/local/bin` on Intel Macs) comes before `/bin` on `PATH` so `#!/usr/bin/env bash` picks it up.
    - **Container quarantine:** Optional Docker or Podman CLI (Command-Line Interface).
    - **System crash and OOM (Out-Of-Memory) logs:** Linux with `systemd` (`journalctl`, `coredumpctl`, optional `systemd-oomd`) and optional Wayland/X11 desktop logging.

## Keep daemon telemetry out of Git

Before running parallel coding agents, move all operational telemetry (heartbeats, run logs, timing metrics, and queue status) out of your Git repositories and into a user-private SQLite database such as `~/.local/state/agent-ops/telemetry.db` (`chmod 0600`, meaning owner read/write only, in WAL or Write-Ahead Logging mode).

When background daemons append status lines to tracked Markdown or JSON files inside a repository, every worker hits dirty working trees, rebase (replaying commits onto a newer base commit) failures, and pointless merge conflicts over timestamps. Reserve Git for source code, documentation, and deliberate human or verified-agent commits.

## Object-store merges with compare-and-swap { #object-store-merge }

### Why live-tree merges break parallel workflows

Running `git checkout main && git merge worker-branch` in your main checkout fails as soon as two agents finish close together or you have uncommitted edits open in your editor. Worse, a purely textual 3-way Git merge can exit `0` while introducing a **semantic conflict**: for example, Worker A changes `retry_delay(value)` from seconds to milliseconds while Worker B adds a new caller `retry_delay(30)` assuming seconds. Git merges both files cleanly, and production breaks silently.

### What actually works

Compute the merge inside Git's object database without touching your working tree, run your real test suite inside a detached temporary **worktree** (a separate checked-out working directory sharing the same Git object store, checked out directly to a commit hash rather than a named branch), and advance `refs/heads/main` only via an atomic **CAS** (Compare-And-Swap) reference update so a concurrent merge never gets overwritten. In the diagram below, a **SHA** is the cryptographic commit hash identifying a Git object, and **HEAD** is Git's pointer to the active commit or branch tip.

```mermaid
flowchart LR
    A["Read OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(pure object store, 0 tree edits)"]
    B --> C["git commit-tree<br/>(candidate commit SHA)"]
    C --> D["Detached temp worktree<br/>(run real unit/integration tests)"]
    D -->|"Tests pass"| E["git update-ref --stdin<br/>(CAS: expected OLD_SHA)"]
    D -->|"Tests fail"| F["Abort & remove temp worktree<br/>(main untouched)"]
    E -->|"OLD_SHA moved"| G["CAS conflict: retry on new HEAD"]
```

Create `~/.local/bin` first (`mkdir -p ~/.local/bin`), save this script as `~/.local/bin/merge-branch-cas.sh`, and make it executable (`chmod +x ~/.local/bin/merge-branch-cas.sh`):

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

!!! tip "Sync your checked-out branch after a CAS update"
    `git update-ref` moves `refs/heads/main` without modifying your working tree or index. If your interactive checkout is currently on `main`, `git status` will look like staged reversals of the merged commits until you sync. The cleanest pattern is to keep interactive work on feature branches and pull updates with `git merge --ff-only main` (`--ff-only` means fast-forward only, refusing to create a merge commit). If you do stay checked out on a clean `main`, sync your working tree with `git reset --keep HEAD`.

<!-- check-procedure -->
- **Check:** Create a throwaway test repo (`git init -b main`), commit a baseline file, create a branch with a unit test, and run `~/.local/bin/merge-branch-cas.sh <branch> main "python3 -m unittest"`; then test CAS safety by manually feeding a stale `OLD_SHA` into `printf 'update refs/heads/main %s %s\n' "$NEW" "$STALE" | git update-ref --stdin`.
- **Expected:** The valid run advances `refs/heads/main` while leaving an untracked file in the main working tree untouched, and the stale-SHA command fails with `fatal: update_ref failed` without altering `main`.
- **If different:** Verify `git --version` is `2.38` or newer (`git merge-tree --write-tree` did not exist earlier), and ensure the test command runs inside the detached worktree rather than hardcoding the parent repo path.

## Safe 14-day quarantine (for 30-day untouched scripts) and on-demand dependency maps { #quarantine-cleanup }

Deleting old helper scripts or running `docker system prune -a` feels tidy until a monthly billing script, backup hook, or rare base image breaks weeks later. Replace blind deletes with a reversible quarantine.

### 1. Generate a zero-RAM on-demand dependency map

Before quarantining anything, build a static reference map on demand (zero background daemon, `0 MB` RAM when closed) so you can see which cron jobs, `systemd` units, Git hooks, or scripts call a given script. Save this as `~/.local/bin/script-deps-map.py` and run `chmod +x ~/.local/bin/script-deps-map.py`:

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

### 2. 30-day untouched script quarantine with 14-day auto-restoring tripwire stub

Instead of deleting unreferenced scripts whose `mtime` (last modification time) and `atime` (last access time) are both older than 30 days, move each candidate into a dated quarantine directory and leave an executable **tripwire stub** in its place for 14 days. If an unknown job calls the script during those 14 days, the stub logs the caller's `PPID` (Parent Process ID, the `PID` or Process ID of the process that invoked it), restores the original file atomically, and executes it transparently with all original arguments. Keep `Q_ROOT` on the same filesystem as `BIN_DIR` so `mv` performs an atomic rename rather than a cross-filesystem copy.

Save this as `~/.local/bin/quarantine-scripts.sh` and run `chmod +x ~/.local/bin/quarantine-scripts.sh`:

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

After 14 days, review `${Q_ROOT}/tripwire.log`. Any stub that never fired can be removed along with its archived copy:

```bash
# Preview stubs older than 14 days before deleting
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 -exec grep -l 'QUARANTINE_TRIPWIRE_STUB' {} +
```

### 3. 14-day container image quarantine (never `prune -a`)

Running `docker system prune -a` or `podman system prune -a` wipes every image not attached to a currently running container, including CI (Continuous Integration) build caches and offline rollback images. Instead, record unused images and delete only those that stay unused for 14 full days. Save this as `~/.local/bin/quarantine-images.sh` and run `chmod +x ~/.local/bin/quarantine-images.sh`:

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

## Persistent OOM, crash, and window-event logs { #system-event-logs }

When a long-running local model or background agent disappears overnight, you need facts from the OS rather than guesswork. On Linux with `systemd`, three lightweight commands capture almost every silent disappearance.

### 1. Persistent OOM-kill capture (`journalctl` and `systemd-oomd`)

Kernel OOM kills and `systemd-oomd` (the userspace out-of-memory daemon) events rotate out of volatile logs on reboot unless persisted. Run this daily or on login to append new OOM events into a plain-text ledger without duplicating lines (your user needs `systemd-journal` or `adm` group membership to read system journal kernel events):

```bash
mkdir -p "$HOME/.local/state/crash-logs"
journalctl --cursor-file="$HOME/.local/state/crash-logs/oom.cursor" --no-pager \
  -g "Out of memory|Killed process|oom-kill|systemd-oomd" \
  >> "$HOME/.local/state/crash-logs/oom-events.log" 2>/dev/null || true
```

### 2. Core-dump crash triage (`coredumpctl`)

When a native binary (C/C++/Rust/Qt/Python C-extension) exits with `SIGSEGV` (segmentation fault) or `SIGABRT` (abort signal), `systemd-coredump` records the stack metadata automatically:

```bash
# List crashes from the past 7 days
coredumpctl list --since "7 days ago"

# Inspect the most recent crash without opening an interactive debugger
coredumpctl info --no-pager
```

### 3. Lightweight desktop window-event log

For GUI (Graphical User Interface) agents running inside a headless Wayland or X11 session, log window open/close/crash events to a rolling file so you know whether a browser or editor closed cleanly or vanished mid-step:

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

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `git merge-tree: unknown option --write-tree` | Git version is older than `2.38` | Upgrade Git (`git --version`) before using object-store merges. |
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Another worker advanced `main` during test execution | Re-run `~/.local/bin/merge-branch-cas.sh`; CAS caught the race safely. |
| Tests fail inside the detached worktree with missing `.venv` or `node_modules` | Untracked local dependency folders are not copied into a new Git worktree | Point `TEST_CMD` at your shared virtualenv binary (for example `"$PWD/.venv/bin/pytest -q"` resolved before `cd`) or run `npm ci --offline` / `uv sync --frozen` in the verification step. |
| `git status` shows staged reversals on checked-out `main` after CAS merge | `git update-ref` moved `refs/heads/main` without updating the live index or working tree | Keep interactive edits on feature branches (`git merge --ff-only main`), or sync a clean `main` checkout with `git reset --keep HEAD`. |
| Textual merge passed, production tests failed | Semantic conflict (e.g., seconds vs. milliseconds across two branches) | Keep integration tests inside the detached worktree gate so bad merges never reach `main`. |
| Quarantine script skips files on `relatime` mounts | Linux `relatime` (relative access time, the default mount option) only updates `atime` every 24h or when older than `mtime` | That is safe for a 30-day threshold; verify `find ... -mtime +30 -atime +30` matches only genuinely stale scripts. |
| `coredumpctl list` returns empty after a crash | `systemd-coredump` not installed or `ulimit -c` is `0` | Install `systemd-coredump` and check `/etc/systemd/coredump.conf`. |

For the governance model behind keeping parallel agent branches conflict-free and automated cleanup reversible, see Chapter 6 (*Parallel Merges & Hygiene*) of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6).

## Copy-paste prompt templates

### 1. Set up an object-store CAS merge gate for parallel branches

```text
Inspect this repository's test commands and branch layout.
Add a script `scripts/merge-branch-cas.sh` using `git merge-tree --write-tree`,
`git commit-tree`, a detached temporary worktree, and `git update-ref --stdin`
compare-and-swap on `refs/heads/main`.
Write a regression test simulating a semantic conflict (Branch A changes a helper
from seconds to milliseconds, Branch B adds a caller passing seconds) and prove the
gate rejects the merge without modifying the main working tree.
```

### 2. Audit and quarantine 30-day unused scripts safely

```text
Scan my scripts directory at <PATH> and generate a static JSON dependency map
checking references in crontab, ~/.config/systemd/user, and ~/Projects.
List every executable untouched for > 30 days with zero references.
Do not delete anything: move approved candidates to a dated quarantine folder and
install 14-day auto-restoring tripwire stubs that log caller PID and arguments on use.
```

### 3. Add persistent OOM and crash event logging

```text
Create a lightweight Linux user-level systemd timer and script that appends kernel
OOM-kill, systemd-oomd, and coredumpctl crash summaries from the past 24 hours into
~/.local/state/crash-logs/ (capped at 2,000 lines, 0600 permissions) so silent
overnight worker deaths are visible in the morning.
```

### 4. Reclaim stale Git worktrees, merged branches, and build caches safely

Paste when parallel agent runs leave orphaned worktrees, merged branches, or bloated build artifacts eating disk space; replace `[workspace root]` and `[quarantine or backup folder]`.

```text
Audit [workspace root] for reclaimable Git and build waste without touching any dirty working tree or unmerged work.
1. List all `git worktree list --porcelain` entries, local branches already merged into `main`, and regenerable build/cache directories with exact disk size (`du -sh`).
2. Automatically prune only provably safe items: clean worktrees whose branch is already merged, and regenerable caches older than 14 days.
3. Move any unmerged or questionable stale directories to [quarantine or backup folder] instead of deleting them, and output a short decision table for every remaining item that needs my explicit approval.
```

### 5. Split an oversized branch diff into reviewable slices before code review

Paste when a branch diff exceeds a code-review tool's line limit or mixes generated evidence and lockfiles with hand-written logic; replace `[base branch]`, `[feature branch]`, and `[max lines per review slice, e.g., 2000]`.

```text
Inspect `git diff --stat [base branch]...[feature branch]` (read-only first) and identify why the diff is oversized.
1. Separate generated artifacts, lockfiles, snapshots, and raw evidence JSONs from hand-written source and test changes; print exact line counts for each group.
2. Propose an ordered set of reviewable branches or commit ranges where each logic slice stays under [max lines per review slice, e.g., 2000] changed lines and passes tests independently.
3. After I confirm the split (or immediately if all generated files can be excluded via pathspecs), output the exact `git diff` commands or stacked review branches ready for independent code review.
```

### 6. Diagnose repeating crashes and desktop process stalls from system logs

Paste when a background worker, test runner, or desktop app repeatedly hangs or exits silently and you want forensic root-cause proof before touching configs; replace `[failing app or service name]`, `[number of recent runs, e.g., 4]`, and `[log output file]`.

```text
Investigate why [failing app or service name] failed or hung across its last [number of recent runs, e.g., 4] runs. Stay strictly READ-ONLY until the root cause is proven.
1. Inspect `journalctl`, `coredumpctl` (if available), process exit codes, and the app's own startup logs for the exact timestamp of each failure.
2. If the process is currently hung, inspect its open file descriptors, thread wait states, and CPU/I/O activity without killing it prematurely.
3. Write a concise forensic summary to [log output file] with exact log lines, the proven root cause (no guessing), the minimal fix, and the verification command that proves the crash no longer reproduces.
```

## Further reading

- [Governing AI Agents, Chapter 6: Parallel Merges and Hygiene](https://lennertvhoy.github.io/governing-ai-agents/#ch6) (companion guide on governing autonomous coding agents)
- [Wave Orchestration](wave-orchestration.md)
- [Backups and Disk Survival](../linux/backups-and-disk-survival.md)
- [Headless Hyprland Desktop for GUI Agents](../safety/headless-agent-desktop.md)
