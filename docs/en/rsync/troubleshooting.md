---
title: Troubleshooting
description: Diagnose common rsync errors, decode exit codes, debug SSH and optimize LAN and WAN performance.
---

## Simulate before running {#dryrun}

Always start with a dry run to check what will be changed.

```bash
# Dry run with detailed output
rsync -avhn --delete /source/ /dest/

# Dry run with itemize-changes for a coded summary
rsync -avhin --delete /source/ /dest/

# Dry run with full stats
rsync -avhn --delete --stats /source/ /dest/
```

## Verbosity levels {#verbosity}

| Option       | Details shown                             |
| ------------ | ----------------------------------------- |
| `-v`         | List of transferred files                 |
| `-vv`        | Skipped files and more details            |
| `-vvv`       | Protocol debugging information            |
| `--progress` | Per-file progress bar                     |
| `--stats`    | Overall statistics at the end of transfer |
| `-i`         | Coded summary of each change (itemize)    |

## Common errors and solutions {#errors}

### `rsync: connection unexpectedly closed`

The SSH connection was interrupted. Possible causes:

- The remote server does not have rsync installed
- The remote path does not exist
- Network problem or SSH timeout
- The remote disk is full

```bash
# Check the SSH connection
ssh -vv user@server.com echo "OK"

# Check that rsync is installed on the server
ssh user@server.com "which rsync && rsync --version"
```

### `rsync error: some files/attrs were not transferred (code 23)`

Some files could not be read or written.

```bash
# Check the permissions
ls -la /source/problematic-file

# Run with sudo if needed
sudo rsync -avh /source/ /dest/

# Ignore permission errors
rsync -avh --no-perms --no-owner --no-group /source/ /dest/
```

### `rsync error: some files vanished before they could be transferred (code 24)`

Files were deleted or renamed during the transfer. This is usually harmless (temporary files, rotating logs).

```bash
# Ignore this error in a script
rsync -avh /source/ /dest/
EXIT_CODE=$?
if [ $EXIT_CODE -eq 24 ]; then
    echo "Files vanished during the transfer (normal)"
    exit 0
fi
exit $EXIT_CODE
```

### `failed to set times on "...": Operation not permitted`

The destination filesystem does not support changing timestamps (e.g. FAT32, some NFS/CIFS mounts).

```bash
# Disable timestamp preservation
rsync -rlvh --no-times /source/ /dest/

# Or ignore timestamp errors
rsync -avh --modify-window=1 /source/ /dest/
```

### `@ERROR: auth failed on module`

Authentication failed in rsync daemon mode.

```bash
# Check the permissions of the secrets file
ls -la /etc/rsyncd.secrets
# Must be -rw------- (chmod 600)

# Check the content (user:password format)
cat /etc/rsyncd.secrets

# Check that the module exists in rsyncd.conf
grep -A5 '\[backup\]' /etc/rsyncd.conf
```

### Keep going despite errors

By default, rsync stops if too many errors occur. These options force it to continue:

```bash
# --ignore-errors: keep going even if some I/O operations fail
# Useful when some files are locked or inaccessible
rsync -avh --ignore-errors /source/ /dest/

# --ignore-missing-args: do not fail if a source does not exist yet
rsync -avh --ignore-missing-args /source/optional/ /dest/

# Combination for error-tolerant backups
rsync -avh --ignore-errors --ignore-missing-args \
  --exclude-from=/etc/rsync-excludes.txt \
  /home/ /backup/
EXIT_CODE=$?
# Codes 23 and 24 are harmless — do not treat them as errors
if [ $EXIT_CODE -ne 0 ] && [ $EXIT_CODE -ne 23 ] && [ $EXIT_CODE -ne 24 ]; then
    echo "Fatal rsync error: code $EXIT_CODE"
    exit $EXIT_CODE
fi
```

> **Warning**: `--ignore-errors` can hide real problems. Only use it when you know some files will be inaccessible (e.g. files locked by a running application). Always check the logs.

## Debugging SSH connections {#ssh}

```bash
# SSH connection with verbose debug
ssh -vv user@server.com

# Test rsync with SSH debug enabled
rsync -avhP -e "ssh -vv" /source/ user@server.com:/dest/

# Check the server fingerprint
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

## Performance tuning {#performance}

### Transfer over a LAN (local network)

```bash
# On a LAN, disable compression (CPU > network)
rsync -avh --whole-file /source/ user@server:/dest/
# --whole-file disables the delta algorithm (faster on a LAN)
```

**Why `--whole-file` is faster on a LAN:** rsync's delta algorithm has to read every destination file, compute block checksums, then compare them with the source. This computation costs CPU time and disk I/O. On a Gigabit LAN (125 MB/s), network bandwidth often exceeds disk read speed — it is then faster to send the whole file than to compute deltas. `--whole-file` is enabled automatically for local copies (same machine).

```bash
# Optimal LAN profile: no delta, no compression, fast cipher
rsync -avh --whole-file \
  -e "ssh -o Compression=no -c aes128-gcm@openssh.com" \
  /source/ user@lan-server:/dest/
```

### Transfer over a WAN (Internet)

```bash
# On a WAN, enable compression + bandwidth limiting
rsync -avhzP --bwlimit=5000 /source/ user@server:/dest/

# With zstd (rsync 3.2.3+) for a better ratio
rsync -avhP --compress-choice=zstd --bwlimit=5000 /source/ user@server:/dest/
```

### Lots of small files

```bash
# For millions of small files, disable incremental updates
rsync -avh --no-inc-recursive /source/ /dest/

# Alternative: archive first, then transfer
tar czf - /source/ | ssh user@server "tar xzf - -C /dest/"
```

## rsync exit codes {#codes}

| Code | Meaning                                                | Frequent cause / Action                                               |
| ---- | ------------------------------------------------------ | --------------------------------------------------------------------- |
| `0`  | Success                                                | —                                                                     |
| `1`  | Syntax or usage error                                  | Unknown option or missing path                                        |
| `2`  | Protocol incompatibility                               | Very different rsync versions between source and destination          |
| `3`  | Errors selecting input/output files/dirs               | Badly configured `--include`/`--exclude` rules                        |
| `5`  | Error starting the client-server protocol              | rsync not installed on the remote side, or wrong path                 |
| `10` | Socket I/O error                                       | Network connection dropped or SSH timeout                             |
| `11` | File I/O error                                         | Disk full, read/write permission denied                               |
| `12` | Error in the protocol data stream                      | Stray message on stdout on the server side (bashrc, motd)             |
| `14` | IPC error                                              | Inter-process communication problem                                   |
| `20` | Signal received (SIGUSR1, SIGINT)                      | Ctrl+C or kill sent to the process                                    |
| `23` | Partial transfer — some files could not be transferred | Missing permissions → use `--ignore-errors` if expected               |
| `24` | Files vanished during the transfer (often harmless)    | Temp files/logs deleted during the sync — treat as success in scripts |
| `30` | Timeout in data send/receive                           | Slow connection or overloaded server — increase `--timeout`           |

> See `man rsync` for the complete documentation, or visit [rsync.samba.org](https://rsync.samba.org) for the latest information.

## Going further {#next}

- [Advanced options](/en/help/rsync/advanced) — `--itemize-changes`, `--checksum`, `--bwlimit`
- [Automation](/en/help/rsync/automation) — handling exit codes in scripts
