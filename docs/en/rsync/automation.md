---
title: Automation
description: Schedule rsync backups with cron and systemd, write robust scripts with --link-dest, retention and exit code handling.
---

## Scheduling with cron {#cron}

```bash
# Edit the crontab
crontab -e
```

```crontab
# Daily backup at 2 AM
0 2 * * * /usr/bin/rsync -avh --delete /home/user/data/ /backup/daily/ >> /var/log/rsync-daily.log 2>&1

# Weekly backup on Sunday at 3 AM
0 3 * * 0 /usr/bin/rsync -avh --delete /home/user/ /backup/weekly/ >> /var/log/rsync-weekly.log 2>&1

# Sync every 6 hours to a remote server
0 */6 * * * /usr/bin/rsync -avhz -e "ssh -i /home/user/.ssh/id_rsync" /var/www/ user@backup.srv:/backup/www/ >> /var/log/rsync-www.log 2>&1
```

> Always use the full path to rsync (`/usr/bin/rsync`) in crontabs. Redirect stdout and stderr to a log file for troubleshooting.

## Scheduling with a systemd timer {#systemd}

A modern alternative to cron with built-in logging, dependency management, and catch-up of missed runs.

### Service file

```ini
# /etc/systemd/system/rsync-backup.service
[Unit]
Description=Daily rsync backup
After=network-online.target
Wants=network-online.target
OnFailure=rsync-backup-notify@%n.service

[Service]
Type=oneshot
User=root
ExecStart=/usr/bin/rsync -avh --delete \
    --exclude-from=/etc/rsync-excludes.txt \
    -e "ssh -i /root/.ssh/id_rsync" \
    /home/ backupuser@backup.srv:/backup/homes/
StandardOutput=journal
StandardError=journal
```

### Notification service (template unit)

```ini
# /etc/systemd/system/rsync-backup-notify@.service
[Unit]
Description=rsync backup failure notification
After=network.target

[Service]
Type=oneshot
ExecStart=/bin/bash -c 'echo "Service %i failed" | mail -s "Backup rsync FAILED" admin@example.com'
```

> **Why `OnFailure=` and not `ExecStartPost=`?** For a `Type=oneshot` service, `ExecStartPost=` does not see the exit code of `ExecStart=` — the `$EXIT_STATUS` variable does not exist in this context. `OnFailure=` is the only reliable approach to trigger an action only on failure.

### Timer file

```ini
# /etc/systemd/system/rsync-backup.timer
[Unit]
Description=Timer for the daily rsync backup

[Timer]
# Every day at 2 AM
OnCalendar=*-*-* 02:00:00
# Catch up on missed runs (machine powered off)
Persistent=true
# Add a random delay to avoid spikes (0-30 min)
RandomizedDelaySec=1800

[Install]
WantedBy=timers.target
```

### Enabling and managing

```bash
# Reload the systemd configuration
sudo systemctl daemon-reload

# Enable and start the timer
sudo systemctl enable --now rsync-backup.timer

# Check the timer status
systemctl status rsync-backup.timer
systemctl list-timers | grep rsync

# View the logs
journalctl -u rsync-backup.service --since today

# Run manually (to test)
sudo systemctl start rsync-backup.service
```

## Backup script {#script}

This script creates daily incremental backups with automatic rotation. Thanks to `--link-dest`, each snapshot looks complete but only takes up the space of the modified files.

```bash
#!/bin/bash
set -euo pipefail

# ============================================================
# Configuration
# ============================================================
SOURCE="/home/"
BACKUP_BASE="/backup/snapshots"
EXCLUDE_FILE="/etc/rsync-excludes.txt"
LOG_FILE="/var/log/rsync-backup.log"
RETENTION_DAYS=30          # Retention period in days
DATE=$(date +%F_%H-%M)     # 2026-02-07_02-00
SSH_KEY="/root/.ssh/id_rsync"

# ============================================================
# Functions
# ============================================================
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

cleanup() {
    log "Cleaning up backups older than $RETENTION_DAYS days..."
    find "$BACKUP_BASE" -maxdepth 1 -type d -mtime +$RETENTION_DAYS -exec rm -rf {} + 2>/dev/null || true
    log "Cleanup done."
}

# ============================================================
# Execution
# ============================================================
log "=== Backup started ==="
log "Source: $SOURCE"
log "Destination: $BACKUP_BASE/$DATE"

# Create the base folder if needed
mkdir -p "$BACKUP_BASE"

# Find the most recent snapshot for --link-dest
LATEST=$(find "$BACKUP_BASE" -maxdepth 1 -type d -not -name "$(basename $BACKUP_BASE)" | sort -r | head -1)

LINK_DEST_OPT=""
if [ -n "$LATEST" ] && [ -d "$LATEST" ]; then
    LINK_DEST_OPT="--link-dest=$LATEST"
    log "Link-dest: $LATEST"
else
    log "No previous backup found (full backup)"
fi

# Run rsync
rsync -avh --delete \
    --exclude-from="$EXCLUDE_FILE" \
    $LINK_DEST_OPT \
    "$SOURCE" "$BACKUP_BASE/$DATE/" \
    >> "$LOG_FILE" 2>&1

EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
    log "SUCCESS: Backup succeeded: $BACKUP_BASE/$DATE"
elif [ $EXIT_CODE -eq 24 ]; then
    log "WARNING: Backup finished with vanished files (code 24 — normal)"
else
    log "ERROR: rsync error (code $EXIT_CODE)"
    exit $EXIT_CODE
fi

# Rotate old backups
cleanup

log "=== Backup finished ==="
```

```bash
# Make the script executable
chmod +x /usr/local/bin/backup.sh

# Test manually
sudo /usr/local/bin/backup.sh

# Check the snapshots created
ls -la /backup/snapshots/
# 2026-02-05_02-00/
# 2026-02-06_02-00/
# 2026-02-07_02-00/

# Check the disk space used (thanks to hard links)
du -sh /backup/snapshots/*/
# 15G   /backup/snapshots/2026-02-05_02-00/  ← full backup
# 200M  /backup/snapshots/2026-02-06_02-00/  ← only the diffs
# 150M  /backup/snapshots/2026-02-07_02-00/  ← only the diffs
```

## Remote backup {#remote}

An adaptation of the previous script to back up to a remote SSH server while keeping incremental snapshots. Hard links are created on the server side.

```bash
#!/bin/bash
set -euo pipefail

SOURCE="/home/"
REMOTE_USER="backupuser"
REMOTE_HOST="backup.srv"
REMOTE_BASE="/backup/snapshots"
SSH_KEY="/root/.ssh/id_rsync"
EXCLUDE_FILE="/etc/rsync-excludes.txt"
LOG_FILE="/var/log/rsync-remote.log"
DATE=$(date +%F_%H-%M)

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"; }

# Find the latest snapshot on the REMOTE server
LATEST=$(ssh -i "$SSH_KEY" "$REMOTE_USER@$REMOTE_HOST" \
    "ls -dt ${REMOTE_BASE}/*/ 2>/dev/null | head -1" || true)

LINK_DEST_OPT=""
if [ -n "$LATEST" ]; then
    LINK_DEST_OPT="--link-dest=$LATEST"
    log "Remote link-dest: $LATEST"
else
    log "No previous snapshot (full backup)"
fi

log "=== Remote backup started ==="
rsync -avhz --delete \
    --exclude-from="$EXCLUDE_FILE" \
    -e "ssh -i $SSH_KEY" \
    $LINK_DEST_OPT \
    "$SOURCE" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_BASE/$DATE/" \
    >> "$LOG_FILE" 2>&1

EXIT_CODE=$?
if [ $EXIT_CODE -eq 0 ] || [ $EXIT_CODE -eq 24 ]; then
    log "SUCCESS: $REMOTE_BASE/$DATE"
else
    log "ERROR: rsync failed (code $EXIT_CODE)"
    exit $EXIT_CODE
fi
```

> **Important**: With `--link-dest` to a remote server, hard links are created on the server side — rsync only transfers the modified blocks, but each snapshot remains browsable as a complete copy. Hard links only work within the same filesystem on the server.

## Exclusion file {#excludes}

```
# /etc/rsync-excludes.txt

# Temporary files and caches
*.tmp
*.swp
*~
.cache/
.thumbnails/

# Node.js / Python / Dev
node_modules/
__pycache__/
.venv/
.tox/
dist/
build/

# System
/proc/
/sys/
/dev/
/run/
/tmp/
/mnt/
/media/
lost+found/

# Large logs (backed up separately if needed)
*.log

# Trash
.Trash-*/
.local/share/Trash/
```

## Log rotation {#logrotate}

```
# /etc/logrotate.d/rsync-backup
/var/log/rsync-backup.log {
    weekly
    rotate 12
    compress
    delaycompress
    missingok
    notifempty
    create 640 root root
}
```

> **Recommended architecture**: Combine the `backup.sh` script with a systemd timer for a robust solution. The timer handles scheduling and catch-up, the script handles the backup and rotation logic, and journald keeps the logs.

## Going further {#next}

- [Advanced options](/en/help/rsync/advanced) — `--link-dest`, `--bwlimit`, compression for remote transfers
- [Troubleshooting](/en/help/rsync/troubleshooting) — exit codes, SSH errors, performance tuning
