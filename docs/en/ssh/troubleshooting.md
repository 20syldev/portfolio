---
title: SSH troubleshooting
description: Diagnose SSH connection errors, debug with -vvv, and fix permission and key problems.
---

## Debug mode {#debug}

The `-v` option increases SSH's verbosity. Use `-vvv` for maximum detail:

```bash
ssh -vvv user@192.168.1.10
```

```
OpenSSH_9.6p1, OpenSSL 3.0.13
debug1: Reading configuration data /home/user/.ssh/config
debug1: /home/user/.ssh/config line 5: Applying options for prod
debug1: Reading configuration data /etc/ssh/ssh_config
debug1: Connecting to 192.168.1.10 [192.168.1.10] port 22.
debug1: Connection established.
debug1: identity file /home/user/.ssh/id_ed25519_prod type 3
debug1: Authenticating to 192.168.1.10:22 as 'deployer'
debug1: Offering public key: /home/user/.ssh/id_ed25519_prod ED25519
debug1: Server accepts key: /home/user/.ssh/id_ed25519_prod ED25519
Authenticated to 192.168.1.10 ([192.168.1.10]:22) using "publickey".
```

Key lines to watch:

| Line                            | Meaning                               |
| ------------------------------- | ------------------------------------- |
| `Reading configuration data`    | Config files read and options applied |
| `Connecting to ... port 22`     | TCP connection attempt                |
| `Connection established`        | TCP connection succeeded              |
| `identity file ... type 3`      | Private key found and loaded          |
| `Offering public key`           | Key offered to the server             |
| `Server accepts key`            | The server accepts the key            |
| `Authenticated ... "publickey"` | Key authentication succeeded          |

## Common errors and solutions {#errors}

### Permission denied (publickey) {#permission-denied}

```
user@192.168.1.10: Permission denied (publickey).
```

**Possible causes:**

1. **Key not deployed** — The public key is not in `~/.ssh/authorized_keys` on the server

```bash
# Deploy the key
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@192.168.1.10
```

2. **Wrong permissions** — SSH rejects keys if the permissions are too open

```bash
# On the server
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys

# Locally
chmod 600 ~/.ssh/id_ed25519
```

3. **Wrong key used** — SSH tries every key in the agent, not necessarily the right one

```bash
# Specify the key explicitly
ssh -i ~/.ssh/id_ed25519_prod user@192.168.1.10

# Or in ~/.ssh/config
# IdentityFile ~/.ssh/id_ed25519_prod
# IdentitiesOnly yes
```

4. **SSH agent not running** — The key is not loaded

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

### Connection refused {#connection-refused}

```
ssh: connect to host 192.168.1.10 port 22: Connection refused
```

**Possible causes:**

- **sshd is not running** on the server

```bash
# On the server
sudo systemctl status ssh
sudo systemctl start ssh
```

- **Wrong port** — sshd listens on a different port

```bash
# Check the listening port on the server
sudo ss -tlnp | grep sshd

# Connect on the right port
ssh -p 2222 user@192.168.1.10
```

- **Firewall blocks the port** — Check the rules

```bash
# On the server
sudo ufw status
sudo firewall-cmd --list-all
```

### Connection timed out {#connection-timed}

```
ssh: connect to host 192.168.1.10 port 22: Connection timed out
```

**Possible causes:**

- Remote machine powered off or unreachable
- Wrong IP address
- Incorrect network routing
- Firewall DROP (not REJECT) — the packet is silently ignored

```bash
# Test network connectivity
ping 192.168.1.10

# Test whether the port is open
nc -zv 192.168.1.10 22
```

### Host key verification failed {#host-key-changed}

```
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
...
Host key verification failed.
```

This message appears when the server's fingerprint has changed since the last connection. It happens after a server reinstall, an IP change, or (rarely) a MITM attack.

```bash
# Remove the old fingerprint
ssh-keygen -R 192.168.1.10

# Reconnect — a new fingerprint will be offered
ssh user@192.168.1.10
```

> **Security tip**: Before removing the old fingerprint, check with the administrator that the server was indeed reinstalled or modified. If the change is unexpected, it may be a man-in-the-middle attack.

### Too many authentication failures {#too-many-auth}

```
Received disconnect from 192.168.1.10 port 22:2: Too many authentication failures
```

SSH tries every key in the agent before the right one. If the server has a low `MaxAuthTries`, the limit is reached.

```bash
# Solution 1: Specify the key and disable the agent
ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519_prod user@192.168.1.10

# Solution 2: Configure it in ~/.ssh/config
# Host prod
#     IdentityFile ~/.ssh/id_ed25519_prod
#     IdentitiesOnly yes
```

### Broken pipe / Write failed {#broken-pipe}

```
client_loop: send disconnect: Broken pipe
```

The connection was dropped because of inactivity. The server closed the session.

```bash
# Solution: add keepalives in ~/.ssh/config
# Host *
#     ServerAliveInterval 60
#     ServerAliveCountMax 3
```

This sends a signal every 60 seconds. After 3 unanswered signals (180s), SSH cleanly closes the connection.

## Required permissions {#permissions}

SSH strictly checks permissions. Permissions that are too open lead to a silent refusal.

| File/Folder                   | Permission | Command                            |
| ----------------------------- | ---------- | ---------------------------------- |
| `~/.ssh/`                     | `700`      | `chmod 700 ~/.ssh`                 |
| `~/.ssh/authorized_keys`      | `600`      | `chmod 600 ~/.ssh/authorized_keys` |
| `~/.ssh/config`               | `600`      | `chmod 600 ~/.ssh/config`          |
| Private key (`id_ed25519`)    | `600`      | `chmod 600 ~/.ssh/id_ed25519`      |
| Public key (`id_ed25519.pub`) | `644`      | `chmod 644 ~/.ssh/id_ed25519.pub`  |
| `~/.ssh/known_hosts`          | `644`      | `chmod 644 ~/.ssh/known_hosts`     |
| User's home folder            | `755` max  | `chmod 755 ~`                      |

```bash
# Fix all permissions at once
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_* ~/.ssh/authorized_keys ~/.ssh/config 2>/dev/null
chmod 644 ~/.ssh/*.pub ~/.ssh/known_hosts 2>/dev/null
```

## Check the sshd configuration {#sshd-test}

```bash
# Test the syntax of the configuration file
sudo sshd -t
```

If no error is displayed, the configuration is valid.

```bash
# Show the effective configuration (with all default values)
sudo sshd -T
```

```bash
# Show the effective configuration for a specific user
sudo sshd -T -C user=deployer,host=192.168.1.100,addr=192.168.1.100
```

## Server logs {#logs}

```bash
# Journald (systemd)
sudo journalctl -u ssh --since "1 hour ago"

# Log file (Debian/Ubuntu)
sudo tail -50 /var/log/auth.log

# Log file (RHEL/Fedora)
sudo tail -50 /var/log/secure
```

### Useful filters

```bash
# Successful connections
sudo grep "Accepted" /var/log/auth.log

# Failed connections
sudo grep "Failed" /var/log/auth.log

# Closed sessions
sudo grep "Disconnected" /var/log/auth.log
```

For a deeper diagnosis of SSH errors related to rsync, see the [rsync troubleshooting guide](/en/help/rsync/troubleshooting).

## Going further {#next}

- [Security](/en/help/ssh/security) — harden the configuration to reduce problems
- [Configuration file](/en/help/ssh/config) — centralize options and avoid typing mistakes
- [Key management](/en/help/ssh/keys) — manage your keys well to avoid authentication problems
