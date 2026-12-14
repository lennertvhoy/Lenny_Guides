---
title: Encrypted Backups, Btrfs Traps & Disk Survival
description: Practical Linux backup patterns covering Btrfs subvolume boundaries, per-path gitleaks hold-outs, incremental rclone cryptcheck verification, and safe Git and cache cleanup.
---

# Encrypted Backups, Btrfs Traps & Disk-Creep Survival

Running secret-checked encrypted cloud backups from Btrfs snapshots without syncing silent empty directories, verifying uploads without multi-hour re-reads, safeguarding Git repos before cleanups, and stopping daily disk creep.

!!! info "Prerequisites"
    Linux on a **Btrfs** (a copy-on-write Linux filesystem) partition with `btrfs-progs`, **Snapper** (for snapshot management), **`rclone`** (configured with a `crypt` remote), **`gitleaks`** (a secret-scanning CLI), and **`docker`** or **`podman`** for the clean-container restore drill. The Git mirroring, restore drill, and disk-trend sections work on any Linux filesystem.

## Key Terms Before We Start

- **Btrfs subvolume:** An independent filesystem tree inside a Btrfs partition. A Btrfs snapshot captures only its own subvolume and **stops at nested subvolume boundaries**, leaving any nested subvolume mounted inside it looking like an empty folder.
- **`rclone crypt`:** An `rclone` overlay remote that encrypts filenames and file contents on your machine before uploading them to cloud storage, so the storage provider never sees plaintext data.
- **`gitleaks`:** A fast CLI scanner that checks working trees and Git commit history for leaked API keys, tokens, and private keys.
- **`uv`:** A fast Python package and environment manager whose shared download cache lives in `~/.cache/uv`.

## Problem

Three quiet traps ruin Linux workstation backups long before you notice:

1. **Empty directories in Btrfs snapshots:** `btrfs subvolume snapshot -r /home` does **not** descend into nested subvolumes. Any folder turned into a nested subvolume shows up as an empty directory in the snapshot, and an unguarded `rclone sync` treats that empty directory as truth and deletes the remote copy.
2. **All-or-nothing secret gates and blind cleanups:** One accidental token in a single file aborts an entire nightly backup, or an aggressive `git gc --prune=now` destroys unpushed branches because nobody mirrored the repo first.
3. **Hidden disk creep:** Deleted games, **VM** (virtual machine) images, `.cache` directories, and old Snapper snapshots pin 100+ GiB silently until a build fails with `ENOSPC` (No Space Left on Device).

## What actually works

### 1. Subvolume boundary discipline

Separate directories into two clear classes:

- **Backed-up user data and backup verification logs:** Keep them inside the snapshotted subvolume as **plain directories**, never nested subvolumes. Run a preflight `btrfs subvolume list -o /home` check before every snapshot so unexpected nested subvolumes abort early instead of syncing empty trees.
- **High-churn regenerable trees (`Games`, `steamapps/common`, `shadercache`, VM scratch disks, `~/.cache`, ephemeral agent clones):** Move them out of `@home` into **sibling subvolumes** mounted at those paths. Otherwise Snapper snapshots keep deleted game patches and VM blocks pinned on SSD indefinitely.

### 2. Per-path `gitleaks` hold-outs + incremental `rclone cryptcheck`

Instead of letting one stray token cancel the whole night's backup:

1. **Scan the read-only Btrfs snapshot with `gitleaks`:** Scan the working tree (`dir`), full Git history (`--log-opts=--all`), and staged blobs. Strip `Match` snippets so secret values never land in backup logs.
2. **Generate a per-run `rclone` filter:** Hold out only the flagged paths (or `.git` folders for history findings), and seal held-out `.git` repos (via verified `git bundle create --all`) and `.env` files into a separate encrypted archive.
3. **Verify uploads incrementally:** Standard `rclone check` cannot compare encrypted `crypt` hashes directly. Pass `--combined` to `rclone sync`, extract only added or modified paths, and verify those paths with `rclone cryptcheck --files-from-raw` before writing a timestamped status marker. Pair that with a periodic time-budgeted rolling `cryptcheck` over older directories.

### 3. `git clone --mirror` + `git fsck --full` before destructive repo cleanup

Before rewriting history, pruning reflogs, expiring unreachable objects (`git gc --prune=now`), or deleting stale worktrees on an important repo, take a full read-only mirror outside the working tree and verify the object graph first.

### 4. Disk-creep hygiene without breaking running tools

Track free space against an **explicit GiB floor** sized to your drive (rather than a vague percentage). Inspect shared copy-on-write extents with `btrfs filesystem du -s` before assuming duplicate files double disk usage, check `uv` locks directly instead of `pgrep -f uv` (which false-matches any unrelated process whose command line contains the letters `uv`), and never auto-prune container volumes.

## Config and commands

### 1. Preflight Btrfs subvolume check and reflink-aware usage

```bash
# Confirm no unexpected nested subvolumes sit inside /home before snapshotting
sudo btrfs subvolume list -o /home

# Check exclusive vs. shared (reflink/snapshot) bytes before deleting anything
btrfs filesystem du -s ~/Games ~/vms ~/.cache
```

When migrating a high-churn folder into a sibling subvolume atomically:

```bash
# 1. Copy with CoW reflinks into the new sibling subvolume mounted at /path/to/new_subvol
cp -a --reflink=always /path/to/source/. /path/to/new_subvol/

# 2. Verify file counts match before swapping names
find /path/to/source -mindepth 1 | wc -l
find /path/to/new_subvol -mindepth 1 | wc -l

# 3. Swap into place, keeping an atomic rollback copy (.pre-subvol-backup)
mv /path/to/source /path/to/source.pre-subvol-backup
mkdir -p /path/to/source
# Mount the sibling subvolume at /path/to/source, then delete .pre-subvol-backup only after verification
```

Wait up to 120 seconds after `snapper delete` for Btrfs background cleanup before checking `df`.

### 2. Mirror and verify a Git repository before destructive cleanup

```bash
git clone --mirror /path/to/repo /path/to/backups/repo-pre-cleanup.git
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

If `fsck --full` exits non-zero, stop and inspect before pruning anything.

### 3. Incremental `rclone cryptcheck` from `sync --combined`

Set `SNAP_DIR` to the read-only snapshot path you just created (for example, `sudo btrfs subvolume snapshot -r /home /var/tmp/home-snap-$(date +%F)`) and `RUN_FILTER` to the per-run `rclone` filter file produced from your `gitleaks` hold-out list (lines like `- path/to/flagged-file`):

```bash
SNAP_DIR="/var/tmp/home-snap-$(date +%F)"
RUN_FILTER="/tmp/rclone-run-filter.txt"

# 1. Sync (keep --drive-use-trash=false on Google Drive remotes so purged archives do not fill hidden cloud trash)
rclone sync "$SNAP_DIR" "<crypt-remote>:" \
  --filter-from "$RUN_FILTER" \
  --drive-use-trash=false \
  --combined /tmp/rclone-combined.txt

# 2. Extract added or updated paths (+ / *) for targeted verification
awk -F'\t' '$1 ~ /^[*+]$/ {print $2}' /tmp/rclone-combined.txt > /tmp/verify-paths.txt

# 3. Verify encrypted hashes only for touched files before writing a timestamped status marker
rclone cryptcheck "$SNAP_DIR" "<crypt-remote>:" \
  --files-from-raw /tmp/verify-paths.txt
```

Only clean up orphaned snapshot staging folders once their age exceeds your backup unit's `TimeoutStartSec` (the systemd service startup timeout, plus a safety margin), so a manual test never deletes an active nightly snapshot.

### 4. Hunting daily disk growth

```bash
du -xhd 2 ~ | sort -h | tail -n 25
du -sh ~/Games ~/vms ~/.cache 2>/dev/null

# Safe uv cache prune (check the lock file directly instead of pgrep -f)
fuser ~/.cache/uv/.lock 2>/dev/null || UV_LOCK_TIMEOUT=1800 uv cache prune
```

Never run `uv cache prune --force`, `podman volume prune`, or `docker volume prune` from unattended timers; container volumes hold stateful data and `--force` can corrupt active tool environments.

## Clean-Container Encrypted Backup Restore Drill { #restore-drill }

An encrypted cloud backup you have never restored inside a clean environment is only a theory. Running a restore from your everyday shell still relies on host caches, local keyrings, and implicit `~/.config/rclone` state that will not exist after a drive failure.

Test recovery quarterly inside an ephemeral, zero-cache container using only your offline recovery `rclone.conf` mounted read-only, compare **SHA-256** (Secure Hash Algorithm 256-bit) checksums against the original file, and tear down the container immediately afterward:

```bash
# 1. Pick a real canary file on the host and record its SHA-256 checksum
CANARY_REL="Documents/canary.txt"
HOST_SHA=$(sha256sum "$HOME/$CANARY_REL" | awk '{print $1}')
echo "Host SHA-256: $HOST_SHA"

# 2. Restore inside a fresh zero-cache container using only a read-only recovery rclone.conf
#    (Pin the image to a verified @sha256:... digest for production scripts.)
RESTORE_SHA=$(docker run --rm \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid \
  -v /path/to/recovery/rclone.conf:/config/rclone/rclone.conf:ro \
  --entrypoint /bin/sh \
  rclone/rclone:1.68 \
  -c 'rclone copyto "<crypt-remote>:'"$CANARY_REL"'" /tmp/restored && sha256sum /tmp/restored | awk "{print \$1}"')

echo "Restored SHA-256: $RESTORE_SHA"
test "$HOST_SHA" = "$RESTORE_SHA" && echo "PASS: checksums match"
```

Because the container runs with `--rm` and writes decrypted bytes only into an in-memory `--tmpfs /tmp` mount, teardown wipes the restored plaintext automatically when the command exits.

<!-- check-procedure -->
- **Check:** Run the clean-container restore drill above against one known canary file using only your read-only recovery `rclone.conf` (no host `$HOME` or cache mounts) and compare the host and restored SHA-256 hashes.
- **Expected:** The container exits `0`, prints `PASS: checksums match`, and removes both the container and its temporary plaintext copy on exit.
- **If different:** If decryption fails, verify your offline recovery password and salt before relying on the remote; if hashes differ, inspect recent `rclone sync` logs and run `rclone cryptcheck` on that path immediately.

## 14-Day Rolling Median Disk-Trend Alerting { #disk-trend }

Threshold-only alerts fire too late, while day-over-day diff alerts cry wolf every time you unpack a temporary virtual machine (VM) image or install a large game. Logging daily free space in GiB and comparing rolling 7-day medians across a 14-day window ignores single-day spikes while catching steady creep well before `ENOSPC`.

Save this standard-library Python script (for example, as `disk-trend-check.py`) and run it once per day from a systemd timer or cron job:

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

A single-day 60 GiB spike that gets cleaned up the next day moves only 1 of 7 samples and leaves the 7-day median untouched, while a steady 1 GiB/day leak lowers the median by ~7 GiB across 14 days and exits `1` so your alert wrapper notifies you early.

## Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| `rclone sync` wants to delete remote folders after a Btrfs snapshot | A folder inside `/home` is a nested Btrfs subvolume and appears empty in the snapshot | Run `sudo btrfs subvolume list -o /home` before every snapshot; keep backed-up folders as plain directories and move high-churn trees into sibling subvolumes. |
| `df -h` shows almost no freed space right after `snapper delete` | Btrfs cleans deleted snapshot extents asynchronously in the background | Wait up to 120 seconds (or run `sudo btrfs filesystem sync /home`) and inspect shared extents with `btrfs filesystem du -s`. |
| `rclone sync` fails with storage-quota errors while `rclone about` looks free | Purged cloud files are piling up in hidden remote trash | Pass `--drive-use-trash=false` (for Google Drive remotes) and empty the remote trash once. |

## Failure modes and honest limits

- **Cloud trash quota traps:** `rclone about` can show plenty of free space while uploads fail if `--drive-use-trash=false` was omitted and old purged files sit in remote trash.
- **Reflink illusions:** Plain `du -sh` double-counts reflinked Btrfs blocks across files and snapshots. Verify with `btrfs filesystem du -s` first.
- **Hold-outs do not un-leak pushed secrets:** Holding out a `.git` repo protects future cloud backups, but if a secret already entered a public Git push earlier, rotate the credential immediately.

## Copy-Paste Prompt Templates

Replace the text inside `[square brackets]` with your own remote, canary path, and mount point before pasting (adapted from Chapter 6 of [Governing AI Agents](https://lennertvhoy.github.io/governing-ai-agents/#ch6)).

### Backup Restore Drill & Disk Trend

```text
Build two small, reversible operational checks for this Linux host:
1. A clean-container encrypted backup restore drill script targeting remote [rclone crypt remote] and canary file [canary file path, e.g., Documents/canary.txt] that mounts only a read-only recovery `rclone.conf` into an ephemeral `--rm` container with `--tmpfs /tmp`, restores the canary file, compares its SHA-256 hash against the host file, prints PASS/FAIL, and leaves zero plaintext behind on disk.
2. A daily standard-library Python disk-trend check watching [mount path, e.g., /home] that appends `(date, free_gib)` to `~/.local/state/disk-trend.csv` and exits non-zero only if free space drops below [floor GB, e.g., 40 GB] or the 14-day rolling median falls by at least [drop GiB, e.g., 5 GiB] (ignoring 1-day VM or game spikes).
Do not print or copy any credentials from `rclone.conf`. Run both scripts locally on synthetic or read-only inputs and show the raw exit codes and outputs.
```

## Further reading

- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md)
- [Gaming Coexistence & cgroup Isolation](gaming-coexistence-and-x3d.md) (Linux **cgroup**, or control group, CPU/memory isolation)
- [Governing AI Agents: Chapter 6](https://lennertvhoy.github.io/governing-ai-agents/#ch6): operational resilience, restore drills, and prompt library.
- [rclone cryptcheck documentation](https://rclone.org/commands/rclone_cryptcheck/)
