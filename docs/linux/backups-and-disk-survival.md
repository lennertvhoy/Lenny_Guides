# Encrypted Backups, Btrfs Traps & Disk-Creep Survival

Running secret-gated encrypted backups from Btrfs snapshots without silent empty directories, verifying uploads without multi-hour re-reads, safeguarding Git repos before destructive cleanups, and stopping silent daily disk creep.

## Problem

Three silent failure modes ruin workstation backup and storage setups long before you notice:

1. **Empty directories in Btrfs snapshots:** `btrfs subvolume snapshot -r /home` does **not** descend into nested subvolumes. Any directory converted into a nested subvolume shows up in the snapshot as an empty folder—and an unguarded `rclone sync` treats that empty folder as truth and deletes the remote copy.
2. **All-or-nothing secret gates & blind cleanups:** A single leaked token in one file aborts an entire nightly backup, or an aggressive `git gc` / filter-repo destroys unpushed branches because nobody kept an offline mirror first.
3. **Hidden disk creep:** Deleted games, VM images, `.cache` bloat, and Snapper snapshots pin 100+ GiB silently until a build fails with `ENOSPC`.

## What actually works

### 1. Subvolume boundary discipline (protect backups, unpin churn)

Separate directories into two deliberate classes:

- **Backed-up data & backup state/receipts:** Keep them inside the snapshotted subvolume as **plain directories**, never nested subvolumes. Run a preflight `btrfs subvolume list` layout check before every snapshot so unexpected nested subvolumes fail fast instead of syncing empty trees.
- **High-churn regenerable trees (`Games`, `steamapps/common`, `shadercache`, `vms` scratch disks, `~/.cache`, ephemeral agent clones):** Move them out of `@home` into **sibling subvolumes** mounted at the target paths. Otherwise Snapper snapshots pin every deleted game update and VM disk block on SSD.

### 2. Per-path `gitleaks` hold-outs + `rclone cryptcheck --files-from-raw`

Instead of letting one secret finding block the entire nightly upload ("a finding costs one file, never the night"):

1. **Scan the exact read-only Btrfs snapshot** with `gitleaks`: worktree (`dir`), full history (`--log-opts=--all`), unreachable blobs (`git fsck`), and staged index blobs. Strip `Match` context so secrets are never written into backup logs.
2. **Generate a per-run `rclone` filter** that holds out only the flagged files (or `.git` directories for history findings) up to a sanity cap, and double-encrypt held-out `.git` repos (`git bundle create --all` verified with `git bundle verify`, re-sealed only when `git for-each-ref` + `HEAD` digest changes) and excluded `.env` files into a separate sealed archive.
3. **Verify uploads incrementally:** `rclone check` cannot verify `crypt` hashes. Parse `rclone sync --combined` to pass **only** newly uploaded or modified paths to `rclone cryptcheck --files-from-raw` before writing the success receipt. Follow up with a 60-minute time-budgeted rolling deep `cryptcheck` over older directories.

### 3. `git clone --mirror` + `git fsck --full` before destructive repo cleanup

Before rewriting history, pruning reflogs, expiring unreachable objects (`git gc --prune=now`), or deleting stale worktrees on a large repo, take a read-only full mirror outside the working tree and verify the entire object graph first.

### 4. Disk-creep hygiene without breaking running tools

Monitor free space with an **explicit GiB floor** (for example, `< 350 GiB` free on multi-TB NVMe drives) rather than a percentage. Inspect reflinked shared extents with `btrfs filesystem du -s` before assuming duplicate files consume double space, check `uv` locks directly instead of matching `pgrep -f`, and never auto-prune container volumes.

## Config and commands

### 1. Preflight Btrfs subvolume check & reflink-aware usage

```bash
# Verify no unexpected nested subvolumes sit inside /home before snapshotting
sudo btrfs subvolume list -o /home

# Check real exclusive vs shared (reflink/snapshot) space before deleting anything
btrfs filesystem du -s ~/Games ~/vms ~/.cache
```

When migrating a high-churn folder into a sibling subvolume atomically:

```bash
# Copy with CoW reflinks, verify file counts/modes/names, then swap names
cp -a --reflink=always /path/to/source /path/to/new_subvol/
# Only delete .pre-subvol-* staging dir after independent count verification
```

Wait up to 120 seconds after `snapper delete` for the Btrfs transaction commit before expecting `df` to reflect reclaimed space. For legacy read-only snapshots holding dead game directories (never delete `compatdata` save prefixes), toggle `btrfs property set <snap> ro false`, remove the uninstalled game folder, and restore `ro true` inside a `finally` / `trap` block.

### 2. Mirror and verify a Git repository before destructive cleanup

```bash
git clone --mirror /path/to/repo /path/to/backups/repo-pre-cleanup.git
git -C /path/to/backups/repo-pre-cleanup.git fsck --full
```

If `fsck --full` exits non-zero, stop and repair or preserve the original repo before pruning anything.

### 3. Incremental `rclone cryptcheck` from `sync --combined`

```bash
# 1. Sync with --drive-use-trash=false so purged archives do not fill hidden Drive trash quotas
rclone sync "$SNAP_DIR" "<crypt-remote>:" \
  --filter-from "$RUN_FILTER" \
  --drive-use-trash=false \
  --combined /tmp/rclone-combined.txt

# 2. Extract added/updated paths (+ / *) for targeted cryptcheck
#    (If a --max-delete git-repack retry runs, merge both reports minus deleted '!' / '-' rows)
awk -F'\t' '$1 ~ /^[*+]$/ {print $2}' /tmp/rclone-combined.txt > /tmp/verify-paths.txt

# 3. Verify encrypted hashes only for touched files before writing success receipt
rclone cryptcheck "$SNAP_DIR" "<crypt-remote>:" \
  --files-from-raw /tmp/verify-paths.txt
```

Only sweep orphaned snapshot staging directories (such as `/home/.backup-shots/backup-*`) when their age exceeds the backup systemd unit's `TimeoutStartSec` (for example, `> 13 h` for a `12 h` timeout) so a manual test run never deletes a live nightly sync's snapshot.

### 4. Hunting daily disk growth (`Games`, `vms`, `.cache`, `uv`)

```bash
# Top consumers across home (one filesystem, summary depth 2)
du -xhd 2 ~ | sort -h | tail -n 25

# Inspect Games, VMs, and caches specifically
du -sh ~/Games ~/vms ~/.cache 2>/dev/null
```

Prune the `uv` cache safely while MCP servers or `uvx` tools may be active:

```bash
# Never use `pgrep -f uvx` (matches your own subshell); check the lock file directly
fuser ~/.cache/uv/.lock 2>/dev/null || UV_LOCK_TIMEOUT=1800 uv cache prune
```

Never run `uv cache prune --force`, `podman volume prune`, or `docker volume prune` from automated timers—container volumes are stateful data, and `--force` corrupts active `uvx` tool environments.

## Failure modes and honest limits

- **Cloud Drive quota traps:** `rclone about` can report terabytes `Free` in a shared storage pool while automated uploads fail if `--drive-use-trash=false` was omitted and old purged files sit in Drive trash counting against per-user caps.
- **Reflink illusions:** Standard `du -sh` counts reflinked Btrfs blocks twice across files or snapshots. Always verify with `btrfs filesystem du -s` so you do not delete needed backups expecting space that is actually pinned elsewhere.
- **What `gitleaks` hold-outs do not cover:** Holding out a `.git` repo and bundling it locally protects your remote backup from leaking secrets, but if a secret already entered a public Git push earlier, local hold-outs cannot un-leak the remote—rotate the credential immediately.

## Further reading

- [Secret Hygiene & Exports](../safety/secret-hygiene-and-exports.md)
- [Arch + Omarchy + Hyprland as a Daily Driver](arch-omarchy-daily-driver.md)
- [Gaming Coexistence & X3D](gaming-coexistence-and-x3d.md)
- [rclone cryptcheck Documentation](https://rclone.org/commands/rclone_cryptcheck/)
