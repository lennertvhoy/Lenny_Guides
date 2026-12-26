---
title: Test a change and keep a way back
description: Test a merge before updating a branch, keep old scripts recoverable and use Linux logs to investigate crashes.
---

# Test a change and keep a way back { #parallel-git-merges-safe-quarantine-and-crash-logs }

Test a change separately and keep the working version available. Record what happens so you can trace a failure days later.

In Git, the version control tool, [test the combined changes](#object-store-merge) and update the branch only if it hasn’t moved. An old script might still serve a scheduled job, so [let the next call restore it](#quarantine-cleanup). If a program stops overnight, [check the Linux logs](#system-event-logs).

!!! info "What you need"
    - For the merge and quarantine scripts, use Git 2.38+ (required for `git merge-tree --write-tree`), Bash 4+ and Python 3.11+ with SQLite on Linux, macOS or Windows via WSL (Windows Subsystem for Linux).
    - On macOS install a recent Bash (`brew install bash`) and GNU find (`brew install findutils`, substitute `gfind` for `find`).
    - For container images, optionally use the Docker or Podman command-line interface (CLI).
    - For crashes and memory shortages (OOM, out of memory), use Linux with `systemd` (`journalctl`, `coredumpctl`, optional `systemd-oomd`). Desktop logging under Wayland or X11 is optional.

## Keep activity logs separate from code { #keep-daemon-telemetry-out-of-git }

If a background service writes timestamps to a file Git tracks, the project looks edited even when nobody changed the code. That can cause merge conflicts or interrupt a *rebase*, when Git replays changes on a newer starting point. Keep Git for code, documentation and deliberate changes made by people or checked after an agent made them.

Before running coding agents in parallel, move status updates, logs, timings and queue information out of tracked Markdown or JSON (structured text) files. A private SQLite database such as `~/.local/state/agent-ops/telemetry.db` can store them. Use `chmod 0600` for owner-only read and write access and WAL (write-ahead logging) mode to log changes before updating the database.

## Object-store merges with compare-and-swap { #object-store-merge }

### Why live-tree merges break parallel workflows

Running `git checkout main && git merge worker-branch` in your main checkout can disturb your work when two agents finish close together or you have uncommitted edits open in your editor. Worse, a purely textual 3-way Git merge can exit `0` while introducing a **semantic conflict**: for example, Worker A changes `retry_delay(value)` from seconds to milliseconds while Worker B adds a new caller `retry_delay(30)` assuming seconds. Git merges both files cleanly, and production breaks silently.

### What actually works

Compute the merge inside Git's object database without touching your working tree, run your real test suite inside a detached temporary **worktree** (a separate checked-out working directory sharing the same Git object store, checked out directly to a commit hash rather than a named branch), and advance `refs/heads/main` only via an atomic **CAS** (Compare-And-Swap) reference update so a concurrent merge never gets overwritten. In the diagram below, a **SHA** is the cryptographic commit hash identifying a Git object, and **HEAD** is Git's pointer to the active commit or branch tip.

```mermaid
flowchart LR
    A["Read OLD_SHA<br/>(refs/heads/main)"] --> B["git merge-tree --write-tree<br/>(pure object store, 0 tree edits)"]
    B --> C["git commit-tree<br/>(candidate commit SHA)"]
    C --> D["Detached temp worktree<br/>(run real unit/integration tests)"]
    D -->|"Tests pass"| E["git update-ref --stdin<br/>(CAS: expected OLD_SHA)"]
    D -->|"Tests fail"| F["Abort & remove temp worktree<br/>(main untouched)"]
    E -->|"OLD_SHA moved"| G["Rebuild and retest from new main"]
```

Save the following as `~/.local/bin/merge-branch-cas.sh` after `mkdir -p ~/.local/bin`. Run it with Bash from a trusted repository with a Git author configured. Supply a local branch or full commit ID, target branch, trusted test command and any further inputs in merge order. The [two-branch example](wave-orchestration.md#combine-streams) uses the same script. A shared worktree offers no protection from malicious tests.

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

Keep interactive work on another branch. `update-ref` changes only the branch pointer. If `main` is checked out, its files and index stay put and can look like staged reversals. Inspect `git diff` and `git diff --cached` before syncing. Never reset over local changes.

<!-- check-procedure -->
- **Check:** In a disposable repository, start `worker` and `other` from `main` with different committed changes. Leave a local edit and an untracked file. First run the command below with `false` as the test. Then run it as printed.
- **Expected:** Both runs fail. The first leaves `main` unchanged. The second simulates a concurrent update during testing. `main` must still point to `other` and both files must retain your edits.
- **If different:** Check that the refusal says “expected” and that `git rev-parse main other` shows two identical lines. Rebuild and retest from the new tip. Never substitute a later value for `OLD_SHA`.

```bash
bash ~/.local/bin/merge-branch-cas.sh worker main \
  'git merge-base --is-ancestor "$OLD_SHA" refs/heads/other && git update-ref refs/heads/main refs/heads/other "$OLD_SHA"'
```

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

Use a private directory on a filesystem that supports hard links. Check scheduled jobs and keep a separate backup. The map can miss dynamic calls and reading a file can change its access time. Review both its last access and modification times before scanning. Pass one approved executable at a time to `quarantine-scripts.sh`. Pause writers and callers during installation. A hard link preserves the original while a temporary script takes its place by atomic rename.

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

Try this in a disposable directory with a script last read and modified 32 days ago. Move `original` aside and invoke the replacement with a dummy argument. Expect one `FAILED` entry with time and parent process ID, no argument text and a nonzero exit. Put `original` back and retry. The command should receive its arguments unchanged. Two simultaneous calls can leave one caller needing a retry. After 14 days inspect each log and the list below. A monthly job may still need the file.

```bash
find "$HOME/.local/bin" -maxdepth 1 -type f -mtime +14 \
  -exec grep -l '^# QUARANTINE_TRIPWIRE_STUB$' {} +
```

### 3. 14-day container image quarantine (never `prune -a`)

An image may be required for rollback even without a container. Save this sample as `quarantine-images.sh`. It lists candidates after 14 days of observations. Run it regularly and verify each proposed removal against running and stopped containers, changed tags and offline builds. Snapshots cannot prove continuous disuse.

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
| `fatal: update_ref failed for ref 'refs/heads/main': is at <NEW> but expected <OLD>` | Another worker advanced `main` during test execution | Rebuild and rerun the tests using `bash ~/.local/bin/merge-branch-cas.sh worker main "pytest -q"`. |
| Tests fail inside the detached worktree with missing `.venv` or `node_modules` | Untracked local dependency folders are not copied into a new Git worktree | Point `TEST_CMD` at your shared virtualenv binary (for example `"$PWD/.venv/bin/pytest -q"` resolved before `cd`) or run `npm ci --offline` / `uv sync --frozen` in the verification step. |
| `git status` shows staged reversals on checked-out `main` after CAS merge | `git update-ref` moved `refs/heads/main` without updating the live index or working tree | Keep interactive edits on feature branches (`git merge --ff-only main`), or sync a clean `main` checkout with `git reset --keep HEAD`. |
| Textual merge passed, production tests failed | Semantic conflict (e.g., seconds vs. milliseconds across two branches) | Keep integration tests inside the detached worktree gate so bad merges never reach `main`. |
| Old access time | Mount options can delay or suppress updates | Check scheduled callers before acting. |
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
Keep backups. Quarantine only approved candidates for review after 14 days.
Log time, result and parent process ID only. Fail once if the archive is missing.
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
