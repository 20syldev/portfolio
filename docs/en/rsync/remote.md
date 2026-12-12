---
title: Remote transfers
description: SSH transfers (push, pull, keys, restriction), rsyncd daemon mode, SSH tunnel and SSH vs daemon comparison.
---

## SSH mode (default) {#ssh}

The default and most secure mode. The transport is encrypted through SSH, and no specific server configuration is needed — SSH access is enough.

### Push — Send files to a server

```bash
# Send a folder to a remote server
rsync -avhP /home/user/project/ user@server.com:/var/www/project/

# With a custom SSH port
rsync -avhP -e "ssh -p 2222" /home/user/project/ user@server.com:/var/www/project/

# With a specific SSH key
rsync -avhP -e "ssh -i ~/.ssh/id_deploy" /home/user/project/ user@server.com:/var/www/project/
```

```
sending incremental file list
index.html
         8.42K 100%    0.00kB/s    0:00:00 (xfr#1, to-chk=42/44)
app.js
     1.23M  67%  456.12kB/s    0:00:01
     1.84M 100%  523.44kB/s    0:00:03 (xfr#2, to-chk=41/44)
assets/logo.png
       124.5K 100%  412.33kB/s    0:00:00 (xfr#3, to-chk=40/44)

sent 3.21M bytes  received 2.14K bytes  654.22kB/s
total size is 12.45M  speedup is 3.87
```

`to-chk=40/44` — 40 files left to check out of 44 in total. `xfr#3` — 3rd file actually transferred (the others were already up to date). `speedup is 3.87` — the unchanged files avoided 3× their size in network transfer.

### Pull — Fetch files from a server

```bash
# Fetch a folder from a remote server
rsync -avhP user@server.com:/var/log/app/ /local/logs/

# Fetch a single file
rsync -avhP user@server.com:/backup/db-dump.sql.gz /local/backups/
```

## Configuring SSH keys {#keys}

For a complete guide to managing SSH keys (generation, agent, multiple keys), see the [dedicated SSH documentation](/en/help/ssh/keys).

To automate transfers (cron, scripts), set up SSH key authentication to avoid typing the password.

```bash
# 1. Generate a key pair (if not already done)
ssh-keygen -t ed25519 -C "rsync-backup" -f ~/.ssh/id_rsync

# 2. Copy the public key to the remote server
ssh-copy-id -i ~/.ssh/id_rsync.pub user@server.com

# 3. Test the passwordless connection
ssh -i ~/.ssh/id_rsync user@server.com echo "OK"

# 4. Use this key with rsync
rsync -avhP -e "ssh -i ~/.ssh/id_rsync" /source/ user@server.com:/dest/
```

> **Security tip**: For automatic backups, create a dedicated user on the server with restricted permissions. You can limit the SSH key to rsync only in `~/.ssh/authorized_keys` with a `command="..."` prefix.

## Restricting an SSH key to rsync {#restrict}

```
# Limit this key to rsync only
command="rsync --server --sender -vlHogDtpre.iLsfxCIvu . /backup/",no-pty,no-agent-forwarding,no-port-forwarding ssh-ed25519 AAAAC3... rsync-backup
```

## rsync daemon mode {#daemon}

Daemon mode runs as a permanent service on port 873/TCP. It does not encrypt data (except through an SSH tunnel) but offers fine-grained control over shared modules, authentication through a secrets file, and does not require an SSH account.

### Daemon server configuration

```ini
# /etc/rsyncd.conf

# Global configuration
uid = nobody
gid = nogroup
use chroot = yes
max connections = 10
log file = /var/log/rsyncd.log
pid file = /var/run/rsyncd.pid

# "backup" module — readable/writable
[backup]
    path = /srv/backup
    comment = Backup space
    read only = no
    auth users = backupuser
    secrets file = /etc/rsyncd.secrets
    hosts allow = 192.168.1.0/24
    hosts deny = *

# "public" module — read-only
[public]
    path = /srv/public
    comment = Public files
    read only = yes
    list = yes
```

### Password file

```bash
# Create the secrets file (user:password format)
echo "backupuser:SecretPassword123" | sudo tee /etc/rsyncd.secrets

# Strict permissions required
sudo chmod 600 /etc/rsyncd.secrets
```

### Start the daemon

```bash
# Via systemd (recommended)
sudo systemctl enable --now rsync   # Debian/Ubuntu
sudo systemctl enable --now rsyncd  # RHEL/CentOS

# Or manually
rsync --daemon --config=/etc/rsyncd.conf

# Check that the daemon is listening
ss -tlnp | grep 873
```

### Use the daemon (client side)

```bash
# Double-colon syntax (::)
rsync -avhP /data/ backupuser@server::backup/

# URL syntax (rsync://)
rsync -avhP /data/ rsync://backupuser@server/backup/

# List the modules available on a server
rsync rsync://server/

# With a password file (for automation)
echo "SecretPassword123" > ~/.rsync-password
chmod 600 ~/.rsync-password
rsync -avhP --password-file=~/.rsync-password /data/ backupuser@server::backup/
```

## SSH tunnel to an rsync daemon {#tunnel}

To use daemon mode (port 873) with encryption, create an SSH tunnel that forwards a local port to port 873 on the server. All the data then goes through SSH.

```bash
# 1. Create the SSH tunnel in the background
ssh -f -N -L 8873:localhost:873 user@server.com

# 2. Sync through the tunnel (use localhost with the forwarded port)
rsync -avhP --port=8873 /data/ rsync://backupuser@localhost/backup/

# Or in a single command (tunnel built into rsync)
rsync -avhP \
  -e "ssh -L 8873:localhost:873 -o ExitOnForwardFailure=yes" \
  /data/ rsync://backupuser@localhost/backup/

# Close the tunnel after use
pkill -f "ssh -f -N -L 8873"
```

> **Specific use case**: This technique is only useful if you need the features of daemon mode (modules, secrets authentication) on an insecure network. In the vast majority of cases, **native SSH mode is simpler and just as secure**.

## SSH vs Daemon: which one to choose? {#comparison}

| Criterion      | SSH                          | Daemon                         |
| -------------- | ---------------------------- | ------------------------------ |
| Encryption     | Native (SSH)                 | No (except through SSH tunnel) |
| Authentication | SSH key / SSH password       | Dedicated secrets file         |
| System account | Required on the server       | Not required                   |
| Performance    | Slightly slower (encryption) | Faster (no encryption)         |
| Port           | 22 (SSH)                     | 873 (rsync)                    |
| Use case       | Internet, WAN, anywhere      | LAN, trusted network           |

## Firewall configuration {#firewall}

```bash
# For daemon mode, open port 873
sudo ufw allow 873/tcp                    # UFW (Ubuntu)
sudo firewall-cmd --add-port=873/tcp --permanent  # firewalld (RHEL)
sudo firewall-cmd --reload

# For SSH mode, port 22 is usually already open
sudo ufw allow ssh
```

> **Recommendation**: Prefer SSH mode for transfers over the Internet. Use daemon mode only on a trusted local network or through an SSH/VPN tunnel.

## Going further {#next}

- [Automation](/en/help/rsync/automation) — cron, systemd, backup scripts with SSH
- [Troubleshooting](/en/help/rsync/troubleshooting) — common SSH errors, daemon auth, tuning
