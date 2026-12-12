---
title: SSH security
description: Harden the sshd configuration, disable passwords, Fail2Ban, access restrictions and connection auditing.
---

## Hardening checklist {#checklist}

1. Disable passwords → [see below](#disable-password)
2. Disable root login → [see below](#disable-root)
3. Limit the allowed users → [see below](#allowusers)
4. Install Fail2Ban → [see below](#fail2ban)
5. Keep OpenSSH up to date → `sudo apt update && sudo apt upgrade openssh-server`
6. Use ed25519 keys with a passphrase → [key management](/en/help/ssh/keys)
7. Restrict keys to a command when needed → [see below](#restrict-key)

## Disable passwords {#disable-password}

Prerequisites: you have deployed your [SSH key](/en/help/ssh/keys#deploy) and checked that it works.

```bash
sudo nano /etc/ssh/sshd_config
```

```bash
# Disable passwords
PasswordAuthentication no

# Also disable the related methods
ChallengeResponseAuthentication no
UsePAM no
```

```bash
# Check the syntax and restart
sudo sshd -t && sudo systemctl restart ssh
```

> **Security tip**: Before restarting sshd, keep an SSH session open. If the configuration is wrong, you can fix it without locking yourself out.

### Check that passwords are really disabled

```bash
# From another machine, try a password login
ssh -o PubkeyAuthentication=no user@192.168.1.10
```

```
user@192.168.1.10: Permission denied (publickey).
```

If you see `Permission denied (publickey)`, passwords are disabled.

## Disable root login {#disable-root}

```bash
# /etc/ssh/sshd_config
PermitRootLogin no
```

Alternatives:

| Value                  | Behavior                                        |
| ---------------------- | ----------------------------------------------- |
| `no`                   | Root cannot log in over SSH (recommended)       |
| `prohibit-password`    | Root can log in with a key only                 |
| `forced-commands-only` | Root only if the key is restricted to a command |
| `yes`                  | Root can log in (not recommended)               |

## Change the SSH port {#port}

Changing the default port reduces the noise from automated scans. It is **not** a security measure in itself, but it makes the logs lighter.

```bash
# /etc/ssh/sshd_config
Port 2222
```

```bash
# Adjust the firewall
sudo ufw deny 22/tcp
sudo ufw allow 2222/tcp

# Check and restart
sudo sshd -t && sudo systemctl restart ssh
```

> **Note**: Don't forget to update your aliases in [~/.ssh/config](/en/help/ssh/config) if you change the port. [mn](/en/help/linux/mn) and [tote](/en/help/linux/tote) do not store the port: their `target` field points to the `Host` block of that file, so that is the one to edit.

## Limit the allowed users {#allowusers}

```bash
# /etc/ssh/sshd_config

# By user
AllowUsers deployer admin

# By group
AllowGroups ssh-users
```

Only the listed users or groups will be able to connect. Everyone else is refused, even with a valid password or key.

```bash
# Create a dedicated group and add the allowed users to it
sudo groupadd ssh-users
sudo usermod -aG ssh-users deployer
sudo usermod -aG ssh-users admin
```

## Fail2Ban {#fail2ban}

Fail2Ban watches the authentication logs and temporarily bans IPs that fail too many attempts.

### Installation

```bash
# Debian / Ubuntu
sudo apt install fail2ban

# RHEL / Fedora
sudo dnf install fail2ban
```

### Configuration

```bash
# Create a local configuration (do not edit jail.conf directly)
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo nano /etc/fail2ban/jail.local
```

```ini
[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
findtime = 600
bantime = 3600
ignoreip = 127.0.0.1/8 192.168.1.0/24
```

| Directive  | Description                              |
| ---------- | ---------------------------------------- |
| `maxretry` | Number of attempts before banning        |
| `findtime` | Time window for counting attempts (600s) |
| `bantime`  | Ban duration (3600s = 1h)                |
| `ignoreip` | IPs to never ban (local network, VPN)    |

```bash
# Start Fail2Ban
sudo systemctl enable --now fail2ban
```

### Check the status

```bash
sudo fail2ban-client status sshd
```

```
Status for the jail: sshd
|- Filter
|  |- Currently failed: 2
|  |- Total failed:     47
|  `- File list:        /var/log/auth.log
`- Actions
   |- Currently banned: 1
   |- Total banned:     12
   `- Banned IP list:   203.0.113.42
```

```bash
# Manually unban an IP
sudo fail2ban-client set sshd unbanip 203.0.113.42
```

## Restrict an SSH key {#restrict-key}

You can limit what an SSH key can do by adding options in `~/.ssh/authorized_keys` on the server:

```bash
command="/usr/local/bin/backup.sh",no-pty,no-agent-forwarding,no-port-forwarding,no-X11-forwarding ssh-ed25519 AAAAC3NzaC1lZDI1NTE5... backup-key
```

| Option                  | Description                  |
| ----------------------- | ---------------------------- |
| `command="..."`         | Only this command can be run |
| `no-pty`                | No interactive terminal      |
| `no-agent-forwarding`   | No SSH agent forwarding      |
| `no-port-forwarding`    | No tunnels                   |
| `no-X11-forwarding`     | No X11 forwarding            |
| `from="192.168.1.0/24"` | Limit the allowed source IPs |

For a concrete example of key restriction for rsync, see the [dedicated section in the rsync documentation](/en/help/rsync/remote#restrict).

## Audit connections {#audit}

### Real-time logs

```bash
# Follow connections live
sudo journalctl -fu ssh

# Or through the log file
sudo tail -f /var/log/auth.log
```

### Connection history

```bash
# Last successful logins
last -n 20
```

```
deployer pts/0  192.168.1.100  Mon Mar  9 10:00   still logged in
admin    pts/1  192.168.1.101  Mon Mar  9 09:30 - 09:45  (00:15)
deployer pts/0  192.168.1.100  Sun Mar  8 18:00 - 18:30  (00:30)
```

```bash
# Last login of each user
lastlog

# Currently open sessions
who
```

### Look for failed attempts

```bash
# Failed attempts in the logs
sudo grep "Failed password" /var/log/auth.log | tail -20

# Rejected key attempts
sudo grep "Connection closed by authenticating user" /var/log/auth.log | tail -20
```

## Two-factor authentication {#2fa}

For stronger security, you can add a second factor (TOTP) to SSH authentication:

```bash
# Installation
sudo apt install libpam-google-authenticator

# Per-user configuration
google-authenticator
```

The `google-authenticator` module generates a QR code to scan with a TOTP app (Google Authenticator, Authy, etc.). Once configured, every SSH connection will ask for the TOTP code in addition to the key.

> **Note**: A complete 2FA setup requires editing `/etc/pam.d/sshd` and enabling `ChallengeResponseAuthentication yes` in `sshd_config`. Always test in a separate session before closing your active one.

## Going further {#next}

- [Troubleshooting](/en/help/ssh/troubleshooting) — diagnose connection errors
- [Configuration file](/en/help/ssh/config) — centralize connection options
- [Linux hardening](/en/help/hardening/introduction) — harden the system beyond SSH
- [Secrets management](/en/help/hardening/secrets) — protect application keys and tokens
