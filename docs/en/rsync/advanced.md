---
title: Advanced options
description: Include/exclude filters, --delete variants, zstd/lz4 compression, --checksum, --itemize-changes, --bwlimit and incremental snapshots with --link-dest.
---

## Advanced filtering {#filters}

Filter rules are evaluated in order. The first rule that matches wins.

```bash
# Include ONLY .php and .html files, exclude everything else
rsync -avh \
  --include='*.php' \
  --include='*.html' \
  --exclude='*' \
  /var/www/ /backup/www/

# Use a filter file for complex rules
rsync -avh --filter='merge /etc/rsync-filters.txt' /source/ /dest/
```

```
# Temporary files
*.tmp
*.swp
*~

# Build folders
node_modules/
__pycache__/
.cache/
dist/
build/

# Version control files
.git/
.svn/

# Logs
*.log
logs/
```

## --delete variants {#delete}

| Option              | Behavior                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `--delete`          | Deletes files missing from the source (by default: before the transfer).                        |
| `--delete-before`   | Deletes first, then transfers. Frees disk space before the copy.                                |
| `--delete-during`   | Deletes as the scan goes. Faster for large file sets.                                           |
| `--delete-after`    | Transfers first, deletes afterwards. Safer because files are copied before anything is deleted. |
| `--delete-excluded` | Also deletes in the destination the files excluded by `--exclude`.                              |

> **Danger**: `--delete` permanently deletes files! **Always** test with `--dry-run` first.

## Backups with --backup {#backup}

```bash
# Keep old versions in a backup folder
rsync -avh --backup --backup-dir=/backup/old/$(date +%F) \
  --delete /home/user/data/ /backup/data/

# Modified or deleted files are moved to
# /backup/old/2026-02-07/ before being overwritten
```

## Resuming a transfer {#resume}

```bash
# --partial keeps partially transferred files
# --partial-dir stores partial files in a dedicated folder (cleaner)
rsync -avhP --partial-dir=.rsync-partial \
  user@server:/data/big-file.tar.gz /local/

# If the transfer is interrupted, run the same command again:
# rsync will automatically resume where it stopped
```

## Compression {#compression}

```bash
# Standard compression (zlib)
rsync -avz /source/ user@server:/dest/

# zstd compression (rsync 3.2.3+) — faster and better ratio
rsync -avz --compress-choice=zstd /source/ user@server:/dest/

# lz4 compression (rsync 3.2.3+) — ultra-fast, lower ratio
rsync -avz --compress-choice=lz4 /source/ user@server:/dest/

# Disable compression for already compressed files
rsync -av --no-compress /source/*.gz user@server:/dest/
```

`rsync 3.2.3+` — The zstd and lz4 algorithms require rsync 3.2.3+ on both machines.

### Which algorithm to choose?

| Algorithm          | Speed     | Ratio  | Use case                                                         |
| ------------------ | --------- | ------ | ---------------------------------------------------------------- |
| **zlib** (default) | Medium    | Good   | Maximum compatibility (rsync < 3.2 on the server side)           |
| **zstd**           | Fast      | Best   | WAN with rsync 3.2.3+ on both sides — recommended                |
| **lz4**            | Very fast | Medium | Fast LAN where CPU speed matters more than ratio                 |
| **none**           | N/A       | N/A    | Gigabit LAN, or already compressed files (.gz, .zip, .jpg, .mp4) |

> **Tip**: Never use `-z` on already compressed files — compression will only burn CPU for no gain. Use `--skip-compress` to exclude them:
>
> ```bash
> rsync -avhz --compress-choice=zstd \
>   --skip-compress=gz/bz2/xz/zip/jpg/jpeg/png/mp4/mkv \
>   /source/ user@server:/dest/
> ```

## Checksum {#checksum}

By default, rsync decides to transfer a file if its **size or modification time differ**. If both are identical, rsync assumes the file is unchanged and does not read its content. `--checksum` (`-c`) forces rsync to compute a hash for every file in order to compare the actual content. It is 10 to 50× slower on large sets, but it detects silent corruption.

```bash
# Case 1: after a copy from FAT/NTFS (unreliable timestamps)
rsync -avhc /mnt/windows/data/ /backup/

# Case 2: integrity audit — verify without changing anything
rsync -avhcn /home/user/ /backup/user/
# The dry run with --checksum lists corrupted files without retransferring them

# Case 3: artificial timestamps (touch, tar --preserve-permissions)
# --size-only ignores timestamps and only compares the size
rsync -avh --size-only /archive/ /dest/
```

## Itemize changes {#itemize}

```bash
# Prints a coded summary of each change (format: YXcstpoguax)
rsync -avhi /source/ /dest/
```

Each line starts with an 11-character code. Here is how to read it:

| Position       | Possible values         | Meaning                                                                                                                           |
| -------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Y — Action** | `<` `>` `c` `h` `.` `*` | `<` sent to dest, `>` received from dest, `c` created locally, `h` hard link, `.` no transfer (metadata only), `*` system message |
| **X — Type**   | `f` `d` `L` `D` `S`     | `f` regular file, `d` directory, `L` symbolic link, `D` device, `S` socket                                                        |
| **c**          | `c` `.`                 | Different checksum (modified content)                                                                                             |
| **s**          | `s` `.`                 | Different size                                                                                                                    |
| **t**          | `t` `.`                 | Different timestamp (mtime)                                                                                                       |
| **p**          | `p` `.`                 | Different permissions                                                                                                             |
| **o**          | `o` `.`                 | Different owner (uid)                                                                                                             |
| **g**          | `g` `.`                 | Different group (gid)                                                                                                             |
| **a x**        | `a` `x` `.`             | Different ACLs or extended attributes (xattr)                                                                                     |

```
>f.st......  file sent, size (s) and timestamp (t) changed
>f..t......  file sent, only the timestamp changed
.d..t......  directory not transferred, timestamp updated locally
cL.........  symbolic link created
*deleting    file deleted (with --delete)
hf.........  hard link created (with --hard-links / -H)
>f.st...og.  file sent, size+timestamp+owner+group changed
```

> **Quick reading**: A dot `.` means "unchanged" for that attribute. A line made entirely of dots like `.d.........` means the directory already exists identically — nothing to do.

## Bandwidth {#bandwidth}

```bash
# Limit to 5 MB/s (value in KB/s)
rsync -avhP --bwlimit=5000 /source/ user@server:/dest/

# Limit to 1 MB/s
rsync -avhP --bwlimit=1000 /source/ user@server:/dest/

# Useful to avoid saturating the network connection
# during office hours, for example
```

## Incremental backups {#snapshots}

`--link-dest` creates hard links to the unchanged files of a previous backup. Each snapshot looks complete but only takes up the space of the modified files.

```bash
# Create an incremental snapshot
LATEST=$(ls -td /backup/daily/*/ | head -1)
rsync -avh --delete \
  --link-dest="$LATEST" \
  /home/user/ /backup/daily/$(date +%F)/

# Result: each /backup/daily/2026-02-07/ folder contains
# a "complete" copy but unchanged files are
# hard links → almost no extra disk space
```

### Check the space actually used

```bash
# Appearance: each snapshot seems to take 1.2G
du -sh /backup/daily/*/
# 1.2G    /backup/daily/2026-02-05/
# 1.2G    /backup/daily/2026-02-06/
# 1.2G    /backup/daily/2026-02-07/

# Reality: the parent folder only uses 1.4G in total
du -sh /backup/daily/
# 1.4G    /backup/daily/      ← instead of 3.6G (3 × 1.2G)!

# Proof: check that an unchanged file is shared by 3 snapshots
stat /backup/daily/2026-02-07/home/user/report.pdf | grep Nlink
# Nlink: 3   ← 3 directories share the same inode
```

> **Important limitation**: hard links only work within the **same filesystem**. If `--link-dest` points to a different mounted partition (e.g. `/mnt/nas/`), rsync will copy every file in full without creating hard links.

> **Summary**: The most common combination for an efficient backup is `rsync -avhP --delete --exclude-from=excludes.txt`. Add `--link-dest` for incremental backups and `-z` for remote transfers.

## Going further {#next}

- [Remote transfers](/en/help/rsync/remote) — SSH, rsync daemon, tunnel
- [Automation](/en/help/rsync/automation) — backup scripts, cron, systemd
- [Troubleshooting](/en/help/rsync/troubleshooting) — common errors, exit codes
