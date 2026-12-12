---
title: Advanced security
description: AppArmor, SELinux, kernel hardening with sysctl, log monitoring, login.defs and a production checklist.
---

## AppArmor vs SELinux {#mac}

Mandatory access controls (MAC) add a layer of security on top of classic Unix permissions. Even if a process runs as root, MAC can prevent it from accessing certain files or resources.

| Criterion     | AppArmor                    | SELinux                         |
| ------------- | --------------------------- | ------------------------------- |
| Approach      | Path-based                  | Label-based                     |
| Distributions | Ubuntu, Debian, SUSE        | RHEL, Fedora, CentOS, Rocky     |
| Complexity    | Simple to configure         | Complex, steep learning curve   |
| Profiles      | Per application (text file) | Global compiled policy          |
| Modes         | Enforce, Complain           | Enforcing, Permissive, Disabled |
| Granularity   | Good                        | Very fine                       |
| Learning time | Quick (days)                | Long (weeks)                    |

> **Recommendation:** On Debian/Ubuntu, use AppArmor. On RHEL/Fedora, use SELinux. Never disable MAC without a good reason.

## AppArmor {#apparmor}

### Checking the status

```bash
# Check AppArmor status
sudo aa-status
```

```
apparmor module is loaded.
38 profiles are loaded.
36 profiles are in enforce mode.
   /usr/bin/evince
   /usr/sbin/cups-browsed
   /usr/sbin/cupsd
   /usr/sbin/ntpd
   ...
2 profiles are in complain mode.
   /usr/bin/firefox
```

### Operating modes

| Mode       | Behavior                                  |
| ---------- | ----------------------------------------- |
| `enforce`  | Blocks unauthorized actions and logs them |
| `complain` | Allows everything but logs violations     |
| `disabled` | Profile disabled                          |

```bash
# Switch a profile to complain mode (for testing)
sudo aa-complain /etc/apparmor.d/usr.sbin.nginx

# Switch back to enforce mode
sudo aa-enforce /etc/apparmor.d/usr.sbin.nginx

# Disable a profile
sudo aa-disable /etc/apparmor.d/usr.sbin.nginx
```

### Managing profiles

```bash
# Install additional utilities
sudo apt install apparmor-utils

# List all profiles and their modes
sudo aa-status

# Reload all profiles
sudo systemctl reload apparmor

# Generate a new profile for a program
sudo aa-genprof /usr/sbin/nginx
```

> **Tip:** When you set up a new service, first switch its profile to `complain` mode, use the service normally for a few days, then switch to `enforce` once the profile has been refined.

## Chroot jails {#chroot}

A **chroot** isolates a process in a subdirectory of the filesystem. The process cannot access files outside its "jail".

```
Real filesystem                  Chroot jail
/                                /srv/jail/
├── bin/                         ├── bin/
├── etc/                         ├── etc/
├── home/                        ├── lib/
├── srv/                         └── (nothing else)
│   └── jail/  <──  root as seen by the process
└── ...
```

```bash
# Create a minimal chroot environment
sudo mkdir -p /srv/jail/{bin,lib,lib64,etc}

# Copy necessary binaries and libraries
sudo cp /bin/bash /srv/jail/bin/
sudo cp /lib/x86_64-linux-gnu/libc.so.6 /srv/jail/lib/
sudo cp /lib64/ld-linux-x86-64.so.2 /srv/jail/lib64/

# Enter the chroot
sudo chroot /srv/jail /bin/bash
```

> **Note:** A chroot alone is not a sufficient security measure. A root process can escape from it. For real isolation, combine it with AppArmor or use containers (LXC, Docker).

## Kernel hardening {#sysctl}

The `/etc/sysctl.conf` file (or `/etc/sysctl.d/*.conf`) lets you change kernel parameters at runtime. Several parameters strengthen network and system security.

### Network parameters

```bash
# /etc/sysctl.d/99-hardening.conf

# Disable IP forwarding (unless the server is a router)
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0

# Disable ICMP redirects (prevent MITM attacks)
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0

# Enable SYN cookies (protect against SYN flood attacks)
net.ipv4.tcp_syncookies = 1

# Ignore ICMP broadcast requests (prevent smurf attacks)
net.ipv4.icmp_echo_ignore_broadcasts = 1

# Log suspicious packets (martians)
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1

# Disable source routing (prevent IP spoofing)
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0

# Enable reverse path filtering (anti-spoofing)
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
```

### System parameters

```bash
# Restrict access to kernel logs
kernel.dmesg_restrict = 1

# Restrict access to kernel pointers
kernel.kptr_restrict = 2

# Disable magic SysRq key (prevents keyboard-based exploits on physical access)
kernel.sysrq = 0

# Restrict ptrace (process tracing) to parent processes only
kernel.yama.ptrace_scope = 1

# Randomize memory layout (ASLR)
kernel.randomize_va_space = 2
```

### Applying the changes

```bash
# Apply all sysctl parameters
sudo sysctl -p /etc/sysctl.d/99-hardening.conf

# Verify a specific parameter
sysctl net.ipv4.ip_forward
```

## Logging and monitoring {#logging}

### journalctl

`journalctl` is the interface for reading systemd logs:

```bash
# Follow logs in real time
sudo journalctl -f

# Logs for a specific service
sudo journalctl -u ssh.service

# Logs since last boot
sudo journalctl -b

# Logs from the last hour
sudo journalctl --since "1 hour ago"

# Logs with priority error or higher
sudo journalctl -p err

# Disk usage of journal
sudo journalctl --disk-usage
```

### Configuring log retention

```bash
# /etc/systemd/journald.conf
[Journal]
SystemMaxUse=500M
MaxRetentionSec=3month
```

```bash
# Apply changes
sudo systemctl restart systemd-journald
```

### rsyslog

For traditional logs in `/var/log/`:

```bash
# Authentication logs
sudo tail -f /var/log/auth.log

# System logs
sudo tail -f /var/log/syslog

# Kernel messages
sudo tail -f /var/log/kern.log
```

### What to monitor?

| Log                      | Content                           | Look for                       |
| ------------------------ | --------------------------------- | ------------------------------ |
| `/var/log/auth.log`      | Authentication (SSH, sudo, login) | Failed password, invalid user  |
| `/var/log/syslog`        | General system messages           | Errors, crashing services      |
| `/var/log/kern.log`      | Kernel messages                   | Hardware errors, AppArmor deny |
| `journalctl -u ssh`      | SSH logs                          | Logins, logouts, failures      |
| `journalctl -u fail2ban` | Fail2Ban logs                     | Banned IPs, unbans             |

## Password policy {#login-defs}

### /etc/login.defs

This file controls the password policy for local accounts:

```bash
# /etc/login.defs

# Password aging
PASS_MAX_DAYS   90
PASS_MIN_DAYS   7
PASS_WARN_AGE   14
PASS_MIN_LEN    12

# UID/GID ranges
UID_MIN         1000
UID_MAX         60000

# Encryption method for passwords
ENCRYPT_METHOD  SHA512

# umask for new home directories
UMASK           027
```

| Directive        | Recommendation | Explanation                           |
| ---------------- | -------------- | ------------------------------------- |
| `PASS_MAX_DAYS`  | 90             | Force a password change every 90 days |
| `PASS_MIN_DAYS`  | 7              | Prevent changes that are too frequent |
| `PASS_WARN_AGE`  | 14             | Warn 14 days before expiration        |
| `PASS_MIN_LEN`   | 12             | Minimum length (12+ characters)       |
| `ENCRYPT_METHOD` | SHA512         | Strong hashing for passwords          |

```bash
# Check password policy for a specific user
sudo chage -l deployer

# Force password change on next login
sudo chage -d 0 deployer
```

## Login banners {#banners}

### /etc/issue (before login)

Displayed before authentication on local terminals and over SSH:

```bash
# /etc/issue
Authorized access only. All activity is monitored and logged.
Unauthorized access is prohibited and will be prosecuted.
```

### /etc/issue.net (SSH)

Specific to SSH connections:

```bash
# /etc/issue.net
*********************************************
*  Authorized access only.                  *
*  All sessions are monitored and logged.   *
*********************************************
```

```bash
# Enable in sshd_config
# /etc/ssh/sshd_config
Banner /etc/issue.net
```

### /etc/motd (after login)

Displayed after a successful login:

```bash
# /etc/motd
System: production-web-01
Last security audit: 2026-03-01
Contact: admin@example.com
```

> **Legal note:** In some jurisdictions, a warning banner is a legal prerequisite for prosecuting unauthorized access. Even if you never prosecute anyone, it is good practice.

## Production server checklist {#checklist}

Summary of the hardening measures to apply on a production server:

```bash
# Quick verification script
echo "=== SSH ==="
sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication|allowgroups'

echo "=== Firewall ==="
sudo ufw status

echo "=== Services ==="
systemctl list-units --type=service --state=running --no-pager

echo "=== Ports ==="
sudo ss -tlnp

echo "=== Sysctl ==="
sysctl net.ipv4.ip_forward net.ipv4.tcp_syncookies kernel.randomize_va_space

echo "=== Updates ==="
apt list --upgradable 2>/dev/null | wc -l

echo "=== AppArmor ==="
sudo aa-status | head -5

echo "=== SUID files ==="
sudo find / -perm -4000 -type f 2>/dev/null | wc -l
```

| Category    | Measure                         | Related doc                                    |
| ----------- | ------------------------------- | ---------------------------------------------- |
| Access      | SSH root disabled, keys only    | [SSH](/en/help/hardening/ssh)                  |
| Access      | Fail2Ban active                 | [SSH security](/en/help/ssh/security#fail2ban) |
| Network     | UFW enabled, deny by default    | [Firewall](/en/help/hardening/firewall)        |
| Services    | Only necessary services running | [Services](/en/help/hardening/services)        |
| Updates     | unattended-upgrades configured  | [Updates](/en/help/hardening/updates)          |
| Kernel      | Hardened sysctl                 | [Sysctl](#sysctl)                              |
| Permissions | umask 027, SUID audited         | [Users](/en/help/hardening/users)              |
| MAC         | AppArmor in enforce mode        | [AppArmor](#apparmor)                          |
| Audit       | Lynis score 80+                 | [Lynis](/en/help/hardening/updates#lynis)      |
| Logs        | Centralized and monitored logs  | [Logging](#logging)                            |

## Going further {#next}

- [Introduction to hardening](/en/help/hardening/introduction) — back to the fundamentals
- [Updates and audit](/en/help/hardening/updates) — Lynis to measure the hardening level
- [Introduction to cryptography](/en/help/cryptography/introduction) — understanding the algorithms that protect communications
