---
title: Users and permissions
description: Linux account management, sudo configuration, file permissions, SUID/SGID and security best practices.
---

## User management {#user-management}

Every person or service that interacts with the system must have its own account. No shared accounts, no direct root login.

### Creating a user

```bash
# Create a user with home directory and default shell
sudo useradd -m -s /bin/bash deployer

# Set the password
sudo passwd deployer
```

### Modifying a user

```bash
# Change the default shell
sudo usermod -s /bin/zsh deployer

# Lock an account (disable login without deleting)
sudo usermod -L deployer

# Unlock an account
sudo usermod -U deployer
```

### Deleting a user

```bash
# Delete user and home directory
sudo userdel -r former-employee

# Delete user only (keep home directory for audit)
sudo userdel former-employee
```

> **Best practice:** Before deleting an account, check its files and cron jobs. Use `sudo crontab -u user -l` and `find / -user user 2>/dev/null` for a quick audit.

## Understanding passwd and shadow {#passwd-shadow}

```bash
# /etc/passwd — visible by all users (no passwords here)
deployer:x:1001:1001:Deployer Account:/home/deployer:/bin/bash
```

| Field    | Value              | Description           |
| -------- | ------------------ | --------------------- |
| Login    | `deployer`         | Username              |
| Password | `x`                | Points to /etc/shadow |
| UID      | `1001`             | Numeric identifier    |
| GID      | `1001`             | Primary group         |
| GECOS    | `Deployer Account` | Comment (full name)   |
| Home     | `/home/deployer`   | Home directory        |
| Shell    | `/bin/bash`        | Default shell         |

```bash
# /etc/shadow — readable by root only (hashed passwords)
deployer:$6$rounds=5000$salt$hash...:19500:0:99999:7:::
```

The `/etc/shadow` file contains the hashed passwords. It must **never** be readable by a standard user:

```bash
# Verify permissions on shadow file
ls -l /etc/shadow
# Expected: -rw-r----- 1 root shadow
```

## Groups {#groups}

Groups let you manage permissions collectively rather than individually.

```bash
# Create a group
sudo groupadd ssh-users

# Add a user to a supplementary group
sudo usermod -aG ssh-users deployer

# List groups for a user
groups deployer

# List all members of a group
getent group ssh-users
```

> **Warning:** Always use `-aG` (append + group). Without the `-a`, `usermod -G` **replaces** all of the user's secondary groups instead of adding one.

## sudo configuration {#sudo}

### The /etc/sudoers file

**Never** edit `/etc/sudoers` directly. Always use `visudo`, which checks the syntax before saving:

```bash
sudo visudo
```

### Limiting sudo access

```bash
# Allow a user to run all commands
deployer ALL=(ALL:ALL) ALL

# Allow a user to run specific commands only
backup ALL=(ALL) NOPASSWD: /usr/bin/rsync, /usr/bin/systemctl restart backup.service

# Allow a group to run commands
%ssh-users ALL=(ALL:ALL) ALL
```

| Directive           | Description                                     |
| ------------------- | ----------------------------------------------- |
| `ALL=(ALL:ALL) ALL` | All commands, all hosts, all users              |
| `NOPASSWD:`         | No password asked (limit to the strict minimum) |
| `%group`            | Applies the rule to an entire group             |

### sudo best practices

```bash
# Create a dedicated file for custom rules (cleaner than editing sudoers)
sudo visudo -f /etc/sudoers.d/deployer
```

```bash
# Verify who has sudo access
getent group sudo

# Check sudo configuration for a user
sudo -l -U deployer
```

> **Security:** Avoid `NOPASSWD: ALL`. If an attacker compromises an account with this configuration, they get full root access without any password.

## File permissions {#permissions}

### Understanding rwx

Every file has three permission levels for three categories:

```
    -rwxr-xr--  1  deployer  www-data  4096  Mar 9  10:00  script.sh
    │├┬┤├┬┤├┬┤        │         │
    │ │  │  │      Owner      Group
    │ │  │  └───── Others (r--)   : read only
    │ │  └──────── Group  (r-x)   : read + execute
    │ └─────────── Owner  (rwx)   : read + write + execute
    └───────────── Type   (-)     : regular file
```

| Permission  | File          | Directory           | Octal value |
| ----------- | ------------- | ------------------- | ----------- |
| `r` (read)  | Read contents | List contents       | 4           |
| `w` (write) | Modify        | Create/delete files | 2           |
| `x` (exec)  | Execute       | Access (cd)         | 1           |

### chmod, chown, chgrp

```bash
# Change permissions (octal)
chmod 750 script.sh    # rwxr-x---

# Change permissions (symbolic)
chmod u+x script.sh    # Add execute for owner
chmod go-w config.txt  # Remove write for group and others

# Change owner
sudo chown deployer:www-data /var/www/site

# Change owner recursively
sudo chown -R deployer:www-data /var/www/site

# Change group only
sudo chgrp www-data /var/www/site/uploads
```

### umask {#umask}

The `umask` defines the permissions that are **removed** by default when creating files and directories:

```bash
# Check current umask
umask
# 0022 (default on most systems)

# Files: 666 - 022 = 644 (rw-r--r--)
# Dirs:  777 - 022 = 755 (rwxr-xr-x)
```

| umask | File permissions | Directory permissions | Usage                |
| ----- | ---------------- | --------------------- | -------------------- |
| 0022  | 644 (rw-r--r--)  | 755 (rwxr-xr-x)       | System default       |
| 0027  | 640 (rw-r-----)  | 750 (rwxr-x---)       | Recommended (server) |
| 0077  | 600 (rw-------)  | 700 (rwx------)       | Most restrictive     |

To make the change permanent, add `umask 0027` to `/etc/profile` or `~/.bashrc`.

## Special permissions {#special-permissions}

### SUID, SGID and sticky bit

| Permission | Octal | On a file                    | On a directory              | Example           |
| ---------- | ----- | ---------------------------- | --------------------------- | ----------------- |
| **SUID**   | 4000  | Runs with the owner's rights | —                           | `/usr/bin/passwd` |
| **SGID**   | 2000  | Runs with the group's rights | New files inherit the group | `/usr/bin/wall`   |
| **Sticky** | 1000  | —                            | Only the owner can delete   | `/tmp`            |

```bash
# Set SUID
chmod u+s /usr/local/bin/program    # or chmod 4755

# Set SGID on a directory
chmod g+s /var/www/shared           # or chmod 2755

# Set sticky bit
chmod +t /tmp                       # or chmod 1777
```

### Finding SUID files {#find-suid}

SUID files are a classic privilege escalation vector. Audit them regularly:

```bash
# Find all SUID files on the system
sudo find / -perm -4000 -type f 2>/dev/null

# Find all SGID files
sudo find / -perm -2000 -type f 2>/dev/null

# Find world-writable files (potential security risk)
sudo find / -perm -o+w -type f 2>/dev/null | grep -v /proc
```

Typical legitimate SUID files: `passwd`, `sudo`, `ping`, `mount`. Any other SUID file must be examined.

## Practical checks {#audit}

Security checklist to run regularly:

```bash
# List users with UID 0 (should only be root)
awk -F: '$3 == 0 {print $1}' /etc/passwd

# List users with empty passwords
sudo awk -F: '$2 == "" {print $1}' /etc/shadow

# List users with a valid shell (exclude nologin/false)
grep -v -E '(/nologin|/false)$' /etc/passwd

# Check for unauthorized sudo access
getent group sudo

# Find files with no owner (orphaned files)
sudo find / -nouser -o -nogroup 2>/dev/null | head -20

# Check permissions on sensitive files
ls -la /etc/shadow /etc/passwd /etc/sudoers /etc/ssh/sshd_config
```

> **Tip:** Automate these checks with a weekly cron script. Or better, use a tool like [Lynis](/en/help/hardening/updates#lynis) that does all of this and more.

## Going further {#next}

- [Securing SSH](/en/help/hardening/ssh) — restrict remote access to the system
- [Services and processes](/en/help/hardening/services) — audit what is running on the system
- [Advanced security](/en/help/hardening/advanced) — AppArmor, kernel parameters and monitoring
