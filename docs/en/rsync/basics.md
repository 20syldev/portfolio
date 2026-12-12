---
title: Basic usage
description: Fundamental rsync syntax, essential options, breakdown of -a and practical commented examples.
---

## Fundamental syntax {#syntax}

```bash
rsync [OPTIONS] SOURCE... DESTINATION

# Syntax examples
rsync -av /source/ /destination/          # Local
rsync -av /source/ user@host:/dest/       # To a remote server
rsync -av user@host:/source/ /dest/       # From a remote server
```

### Mind the trailing slash

The `/` at the end of the source path completely changes the behavior:

```bash
# WITH trailing slash: copies the CONTENTS of the folder
rsync -av /home/user/documents/ /backup/
# Result: /backup/file1.txt, /backup/file2.txt

# WITHOUT trailing slash: copies the folder ITSELF
rsync -av /home/user/documents /backup/
# Result: /backup/documents/file1.txt, /backup/documents/file2.txt
```

## Essential options {#options}

| Option     | Long form              | Description                                                                                                         |
| ---------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `-a`       | `--archive`            | Archive mode: equivalent to `-rlptgoD`. Preserves recursion, links, permissions, timestamps, group, owner, devices. |
| `-v`       | `--verbose`            | Shows the transferred files. Double it (`-vv`) for more detail.                                                     |
| `-h`       | `--human-readable`     | Sizes in KB/MB/GB rather than in bytes.                                                                             |
| `-z`       | `--compress`           | Compresses data during the transfer (useful for slow connections).                                                  |
| `-P`       | `--partial --progress` | Shows progress and keeps partial files (transfer resume).                                                           |
| `-n`       | `--dry-run`            | Simulates the run without changing anything. **Always test first!**                                                 |
| `-r`       | `--recursive`          | Recursive copy into subfolders. Already included in `-a`.                                                           |
| `--delete` | `--delete`             | Deletes files in the destination that no longer exist in the source (exact mirror).                                 |

## Breakdown of `-a` {#archive}

`-a` is a shortcut for seven combined flags. Here is what each one does:

| Flag | Long form              | What is preserved                                         |
| ---- | ---------------------- | --------------------------------------------------------- |
| `-r` | `--recursive`          | Copy into subfolders                                      |
| `-l` | `--links`              | Symbolic links (copied as is, not the target)             |
| `-p` | `--perms`              | File permissions (chmod — e.g. 755, 644)                  |
| `-t` | `--times`              | Modification time (mtime) — critical for subsequent syncs |
| `-g` | `--group`              | Owning group (gid)                                        |
| `-o` | `--owner`              | Owner (uid) — requires root privileges                    |
| `-D` | `--devices --specials` | Special device files and sockets (root only)              |

> **Warning**: `-a` does **not** preserve ACLs (`-A`), extended attributes (`-X`), or hard links (`-H`). For a full system backup, use `-aAXH`.

## Practical examples {#examples}

### Simple local copy

```bash
rsync -avh /home/user/documents/ /mnt/backup/documents/
```

```
sending incremental file list
report.pdf
photos/
photos/vacation.jpg
photos/family.png

sent 15.42M bytes  received 1.23K bytes  10.28M bytes/sec
total size is 15.42M  speedup is 1.00
```

- `sending incremental file list` — rsync builds its list on the fly (incremental mode, the default since rsync 3.0).
- The following lines — each transferred file is displayed. Directories end with `/`.
- `speedup is 1.00` — efficiency ratio. For an initial copy, all files are transferred: speedup = 1.00 (no delta savings). On subsequent syncs, this number goes up.

### Second run (no modified files)

```bash
rsync -avh /home/user/documents/ /mnt/backup/documents/
```

```
sending incremental file list

sent 223 bytes  received 12 bytes  470.00 bytes/sec
total size is 15.42M  speedup is 65.99
```

A `speedup` of 65.99 means rsync only transferred 1/66th of the total file size — just the metadata to check that everything is up to date. No content was retransferred.

### Mirror synchronization (with deletion)

```bash
# WARNING: --delete removes files in /backup/ that no longer exist in /source/
# ALWAYS test with --dry-run first!

# 1. Dry run
rsync -avhn --delete /home/user/projects/ /backup/projects/

# 2. If the result is correct, run it for real
rsync -avh --delete /home/user/projects/ /backup/projects/
```

### Copy with a progress bar

```bash
# -P = --partial + --progress
rsync -avhP /home/user/iso/ubuntu.iso /mnt/usb/

# Output:
# ubuntu.iso
#   2.85G  45%  125.50MB/s    0:00:12
```

### Excluding files

```bash
# Exclude a pattern
rsync -avh --exclude='*.log' /var/www/ /backup/www/

# Exclude several patterns
rsync -avh \
  --exclude='*.log' \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='__pycache__' \
  /home/user/project/ /backup/project/

# Exclude from a file
rsync -avh --exclude-from='exclude-list.txt' /source/ /dest/
```

> **Best practice**: Always use `-n` (dry-run) before any rsync command involving `--delete`. It shows you exactly what will be changed without touching the files.

## Going further {#next}

- [Advanced options](/en/help/rsync/advanced) — complex filters, compression, `--link-dest`, `-i`
- [Remote transfers](/en/help/rsync/remote) — SSH, rsync daemon
- [Automation](/en/help/rsync/automation) — cron, systemd, backup scripts
