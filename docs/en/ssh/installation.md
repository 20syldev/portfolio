---
title: Server installation and configuration
description: Install the OpenSSH client and server on Debian, Ubuntu, RHEL, Arch and macOS, and configure sshd_config.
---

## SSH client {#client}

The SSH client is usually preinstalled. Check with:

```bash
ssh -V
```

```
OpenSSH_9.6p1 Ubuntu-3ubuntu13, OpenSSL 3.0.13 30 Jan 2024
```

If the client is not installed:

```bash
# Debian / Ubuntu
sudo apt install openssh-client

# RHEL / Fedora
sudo dnf install openssh-clients

# Arch Linux
sudo pacman -S openssh

# macOS — preinstalled, but for the latest version:
brew install openssh
```

## SSH server (sshd) {#server}

The SSH server lets other machines connect to yours.

```bash
# Debian / Ubuntu
sudo apt install openssh-server

# RHEL / Fedora
sudo dnf install openssh-server

# Arch Linux
sudo pacman -S openssh
```

### Enable and start the service

```bash
# Enable at boot and start immediately
sudo systemctl enable --now ssh      # Debian/Ubuntu
sudo systemctl enable --now sshd     # RHEL/Fedora/Arch

# Check the status
sudo systemctl status ssh
```

```
● ssh.service - OpenBSD Secure Shell server
     Loaded: loaded (/usr/lib/systemd/system/ssh.service; enabled)
     Active: active (running) since Mon 2026-03-09 10:00:00 CET; 2h ago
   Main PID: 1234 (sshd)
      Tasks: 1 (limit: 4915)
     Memory: 3.2M
```

### Check that sshd is listening

```bash
ss -tlnp | grep 22
```

```
LISTEN  0  128  0.0.0.0:22  0.0.0.0:*  users:(("sshd",pid=1234,fd=3))
LISTEN  0  128     [::]:22     [::]:*  users:(("sshd",pid=1234,fd=4))
```

## sshd configuration {#sshd-config}

The main configuration file is `/etc/ssh/sshd_config`. Here are the most important directives:

| Directive                | Default             | Recommended      | Description                                          |
| ------------------------ | ------------------- | ---------------- | ---------------------------------------------------- |
| `Port`                   | `22`                | `22` (or custom) | Port the server listens on                           |
| `PermitRootLogin`        | `prohibit-password` | `no`             | Forbid root login                                    |
| `PasswordAuthentication` | `yes`               | `no`             | Disable password auth (prefer keys)                  |
| `PubkeyAuthentication`   | `yes`               | `yes`            | Allow public key auth                                |
| `AllowUsers`             | _(all)_             | `user1 user2`    | Limit the allowed users                              |
| `MaxAuthTries`           | `6`                 | `3`              | Maximum number of auth attempts                      |
| `X11Forwarding`          | `no`                | `no`             | X11 forwarding (disable if unused)                   |
| `ClientAliveInterval`    | `0`                 | `300`            | Send a keepalive every N seconds                     |
| `ClientAliveCountMax`    | `3`                 | `2`              | Number of unanswered keepalives before disconnecting |

### Apply the changes

```bash
# Check the syntax before restarting
sudo sshd -t

# Restart the service
sudo systemctl restart ssh      # Debian/Ubuntu
sudo systemctl restart sshd     # RHEL/Fedora/Arch
```

> **Security tip**: Always test the configuration with `sshd -t` before restarting. A syntax error in `sshd_config` can make the server unreachable. Keep an SSH session open while you make changes so you don't lock yourself out.

## Firewall {#firewall}

```bash
# UFW (Ubuntu)
sudo ufw allow ssh
sudo ufw enable

# firewalld (RHEL/Fedora)
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --reload

# With a custom port (e.g. 2222)
sudo ufw allow 2222/tcp
sudo firewall-cmd --permanent --add-port=2222/tcp
sudo firewall-cmd --reload
```

### Check the rules

```bash
# UFW
sudo ufw status verbose

# firewalld
sudo firewall-cmd --list-all
```

## Going further {#next}

- [Key management](/en/help/ssh/keys) — generate and deploy SSH keys
- [Security](/en/help/ssh/security) — harden the sshd configuration, Fail2Ban, auditing
