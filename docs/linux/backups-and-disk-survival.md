---
title: Encrypted Backups, Btrfs Traps & Disk Survival
description: Practical Linux backup patterns covering Btrfs subvolume boundaries, per-path gitleaks hold-outs, incremental rclone cryptcheck verification, and safe Git and cache cleanup.
---

# Encrypted Backups, Btrfs Traps & Disk-Creep Survival

Running secret-checked encrypted cloud backups from Btrfs snapshots without syncing silent empty directories, verifying uploads without multi-hour re-reads, safeguarding Git repos before cleanups, and stopping daily disk creep.

## Two Terms Before We Start

- **Btrfs subvolume:** An independent filesystem tree inside a Btrfs partition. A Btrfs snapshot captures only its own subvolume and **stops at nested subvolume boundaries**, leaving any nested subvolume mounted inside it looking like an empty folder.
- **`rclone crypt`:** An `rclone` overlay remote that encrypts filenames and file contents on your machine before uploading them to cloud storage, so the storage provider never sees plaintext data.

## Problem

Three quiet traps ruin Linux workstation backups long before you notice:

1. **Empty directories in Btrfs snapshots:** `btrfs subvolume snapshot -r /home` does **not** descend into nested subvolumes. Any folder turned into a nested subvolume shows up as an empty directory in the snapshot, and an unguarded `rclone sync` treats that empty directory as truth and deletes the remote copy.
2. **All-or-nothing secret gates and blind cleanups:** One accidental token in a single file aborts an entire nightly backup, or an aggressive `git gc --prune=now` destroys unpushed branches because nobody mirrored the repo first.
3. **Hidden disk creep:** Deleted games, VM images, `.cache` directories, and old Snapper snapshots pin 100+ GiB silently until a build fails with `ENOSPC`.

## What actually works

### 1. Subvolume boundary discipline

Separate directories into two clear classes:

- **Backed-up user data and receipts:** Keep them inside the snapshotted subvolume as **plain directories**, never nested subvolumes. Run a preflight `btrfs subvolume list -o /home` check before every snapshot so unexpected nested subvolumes abort early instead of syncing empty trees.
- **High-churn regenerable trees (`Games`, `steamapps/common`, `shadercache`, VM scratch disks, `~/.cache`, ephemeral agent clones):** Move them out of `@home` into **sibling subvolumes** mounted at those paths. Otherwise Snapper snapshots keep deleted game patches and VM blocks pinned on SSD indefinitely.

### 2. Per-path `gitleaks` hold-outs + incremental `rclone cryptcheck`

Instead of letting one stray token cancel the whole night's backup:

1. **Scan the read-only Btrfs snapshot with `gitleaks`:** Scan the working tree (`dir`), full Git history (`--log-opts=--all`), and staged blobs. Strip `Match` snippets so secret values never land in backup logs.
2. **Generate a per-run `rclone` filter:** Hold out only the flagged paths (or `.git` folders for history findings), and seal held-out `.git` repos (via verified `git bundle create --all`) and `.env` files into a separate encrypted archive.
3. **Verify uploads incrementally:** Standard `rclone check` cannot compare encrypted `crypt` hashes directly. Pass `--combined` to `rclone sync`, extract only added or modified paths, and verify those paths with `rclone cryptcheck --files-from-raw` before writing a success receipt. Pair that with a periodic time-budgeted rolling `cryptcheck` over older directories.

### 3. `git clone --mirror` + `git fsck --full` before destructive repo cleanup

Before rewriting history, pruning reflogs, expiring unreachable objects (`git gc --prune=now`), or deleting stale worktrees on an important repo, take a full read-only mirror outside the working tree and verify the object graph first.

### 4. Disk-creep hygiene without breaking running tools

Track free space against an **explicit GiB floor** sized to your drive (rather than a vague percentage). Inspect shared copy-on-write extents with `btrfs filesystem du -s` before assuming duplicate files double disk usage, check `uv` locks directly instead of matching `pgrep -f`, and never auto-prune container volumes.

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
# Copy with CoW reflinks, verify file counts and permissions, then swap directory names
cp -a --reflink=always /path/to/source /path/to/new_subvol/
# Delete the .pre-subvol-* backup only after independent count verification
```

Wait up to 120 seconds after `snapper delete` for Btrfs background cleanup before checking `df`.

### 2. Mirror and verify a Git repository before destructive cleanup

```bash
git clone --mirror /path/to/repo /path/to/backups/repo-pre-cleanup.git
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

If `fsck --full` exits non-zero, stop and inspect before pruning anything.

### 3. Incremental `rclone cryptcheck` from `sync --combined`

```bash
# 1. Sync with --drive-use-trash=false so purged archives do not fill hidden cloud trash quotas
rclone sync "$SNAP_DIR" "<crypt-remote>:" \
  --filter-from "$RUN_FILTER" \
  --drive-use-trash=false \
  --combined /tmp/rclone-combined.txt

# 2. Extract added or updated paths (+ / *) for targeted verification
awk -F'\t' '$1 ~ /^[*+]$/ {print $2}' /tmp/rclone-combined.txt > /tmp/verify-paths.txt

# 3. Verify encrypted hashes only for touched files before writing the success receipt
rclone cryptcheck "$SNAP_DIR" "<crypt-remote>:" \
  --files-from-raw /tmp/verify-paths.txt
```

Only clean up orphaned snapshot staging folders once their age exceeds your backup unit's `TimeoutStartSec` (plus a safety margin), so a manual test never deletes an active nightly snapshot.

### 4. Hunting daily disk growth

```bash
du -xhd 2 ~ | sort -h | tail -n 25
du -sh ~/Games ~/vms ~/.cache 2>/dev/null

# Safe uv cache prune (check the lock file directly instead of pgrep -f)
fuser ~/.cache/uv/.lock 2>/dev/null || UV_LOCK_TIMEOUT=1800 uv cache prune
```

Never run `uv cache prune --force`, `podman volume prune`, or `docker volume prune` from unattended timers; container volumes hold stateful data and `--force` can corrupt active tool environments.

## Failure modes and honest limits

- **Cloud trash quota traps:** `rclone about` can show plenty of free space while uploads fail if `--drive-use-trash=false` was omitted and old purged files sit in remote trash.
- **Reflink illusions:** Plain `du -sh` double-counts reflinked Btrfs blocks across files and snapshots. Verify with `btrfs filesystem du -s` first.
- **Hold-outs do not un-leak pushed secrets:** Holding out a `.git` repo protects future cloud backups, but if a secret already entered a public Git push earlier, rotate the credential immediately.

## Further reading

- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md)
- [Gaming Coexistence & cgroup Isolation](gaming-coexistence-and-x3d.md)
- [rclone cryptcheck documentation](https://rclone.org/commands/rclone_cryptcheck/)
