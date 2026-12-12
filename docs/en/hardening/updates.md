---
title: Updates and audit
description: Security update management, unattended-upgrades, Lynis audit, CVE checks and package integrity.
---

## Why updates matter {#why}

Every day, new vulnerabilities (CVEs) are discovered in the software installed on your server. An unpatched vulnerability is an open door for an attacker. Security updates fix these flaws, often within hours of their publication.

```
  Vulnerability     CVE           Patch         Update
   discovered     published     available       applied
       │              │             │              │
       ▼              ▼             ▼              ▼
   ────●──────────────●─────────────●──────────────●────────
       │                                            │
       └────────  Vulnerability window  ────────────┘
                  (to be minimized at all costs)
```

The goal is to reduce the **vulnerability window** between the publication of a patch and its application on your system.

## Manual updates {#manual}

### Debian / Ubuntu (apt)

```bash
# Update package lists
sudo apt update

# List upgradable packages
apt list --upgradable

# Upgrade all packages
sudo apt upgrade

# Full upgrade (handles dependency changes)
sudo apt full-upgrade

# Security-only updates
sudo apt upgrade -o Dir::Etc::SourceList=/etc/apt/sources.list -o Dir::Etc::SourceParts=/dev/null
```

### RHEL / Fedora (dnf)

```bash
# Check for updates
sudo dnf check-update

# Apply all updates
sudo dnf update

# Security-only updates
sudo dnf update --security

# List security advisories
sudo dnf updateinfo list security
```

### Checking packages with known CVEs

```bash
# Debian/Ubuntu: check which installed packages have security updates
apt list --upgradable 2>/dev/null | grep -i security

# Show details about a specific package update
apt changelog package-name | head -30
```

## Automatic updates {#unattended}

### unattended-upgrades (Debian/Ubuntu)

The `unattended-upgrades` package automatically applies security updates without manual intervention.

```bash
# Install
sudo apt install unattended-upgrades apt-listchanges

# Enable
sudo dpkg-reconfigure -plow unattended-upgrades
```

### Configuration

```bash
sudo nano /etc/apt/apt.conf.d/50unattended-upgrades
```

```
// Automatically upgrade these origins
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
    "${distro_id}ESMApps:${distro_codename}-apps-security";
    "${distro_id}ESM:${distro_codename}-infra-security";
};

// Remove unused dependencies after upgrade
Unattended-Upgrade::Remove-Unused-Dependencies "true";

// Automatic reboot if required (careful with this)
Unattended-Upgrade::Automatic-Reboot "false";

// Email notifications
Unattended-Upgrade::Mail "admin@example.com";
Unattended-Upgrade::MailReport "on-change";

// Packages to never update automatically
Unattended-Upgrade::Package-Blacklist {
    // "linux-image*";
};
```

| Directive                    | Recommendation | Explanation                     |
| ---------------------------- | -------------- | ------------------------------- |
| `Allowed-Origins`            | Security only  | Do not enable regular updates   |
| `Remove-Unused-Dependencies` | `true`         | Cleans up orphaned dependencies |
| `Automatic-Reboot`           | `false`        | Schedule reboots manually       |
| `Mail`                       | Your email     | Get notified of applied updates |

### Check frequency

```bash
sudo nano /etc/apt/apt.conf.d/20auto-upgrades
```

```
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::Download-Upgradeable-Packages "1";
APT::Periodic::AutocleanInterval "7";
```

| Parameter                       | Value | Description                  |
| ------------------------------- | ----- | ---------------------------- |
| `Update-Package-Lists`          | 1     | Update the lists every day   |
| `Unattended-Upgrade`            | 1     | Daily check                  |
| `Download-Upgradeable-Packages` | 1     | Download ahead of time       |
| `AutocleanInterval`             | 7     | Clean the cache every 7 days |

### Verifying that it works

```bash
# Dry run (simulate without applying)
sudo unattended-upgrades --dry-run --debug

# Check logs
cat /var/log/unattended-upgrades/unattended-upgrades.log

# Last run timestamp
ls -la /var/lib/apt/periodic/
```

## Lynis — security audit {#lynis}

[Lynis](https://cisofy.com/lynis/) is an open source security auditing tool. It analyzes your system and produces a report with concrete recommendations.

### Installation

```bash
# Debian / Ubuntu
sudo apt install lynis

# RHEL / Fedora
sudo dnf install lynis

# From source (latest version)
git clone https://github.com/CISOfy/lynis.git
cd lynis && sudo ./lynis audit system
```

### Running an audit

```bash
# Full system audit
sudo lynis audit system

# Quick scan (less verbose)
sudo lynis audit system --quick
```

### Reading the results

Lynis produces a structured report with a hardening score:

```
  Hardening index : 67 [#############       ]
  Tests performed : 256
  Plugins enabled : 2
```

| Section           | Description                            |
| ----------------- | -------------------------------------- |
| `[WARNING]`       | Important security issues to fix       |
| `[SUGGESTION]`    | Recommended improvements               |
| `Hardening index` | Overall score out of 100 (aim for 80+) |

```bash
# View only warnings
sudo grep -E "warning\[" /var/log/lynis.log

# View suggestions
sudo grep -E "suggestion\[" /var/log/lynis.log

# Full report
cat /var/log/lynis-report.dat
```

> **Tip:** Run Lynis after every hardening session to measure progress. The score should go up with each run.

### Examples of Lynis recommendations

```
[WARNING] Found 2 SUID files that could be reviewed
[SUGGESTION] Consider hardening SSH configuration [SSH-7408]
[SUGGESTION] Install a file integrity tool (AIDE, Tripwire) [FINT-4350]
[SUGGESTION] Enable sysstat to collect accounting [ACCT-9626]
```

Each suggestion includes an identifier (e.g. `SSH-7408`) that you can search for to get the details.

## Package integrity {#integrity}

### GPG verification of repositories

Debian/Ubuntu packages are signed with GPG keys. The package manager automatically verifies these signatures.

```bash
# List trusted repository keys
apt-key list

# On newer systems (apt-key is deprecated)
ls /etc/apt/trusted.gpg.d/
ls /usr/share/keyrings/
```

To learn more about how GPG signatures work, see the [GPG documentation](/en/help/gpg/introduction).

### Verifying the integrity of an installed package

```bash
# Check if package files have been modified
dpkg --verify package-name

# Check all installed packages (can take a while)
dpkg --verify

# Show package checksums
dpkg -V openssh-server
```

```
??5??????   /etc/ssh/sshd_config
```

A `5` in the output indicates that the file has been modified compared to the package version. This is normal for configuration files.

### Manually checking a CVE

```bash
# Search for a specific CVE
apt changelog openssh-server | grep -i CVE

# Check the Debian security tracker
# https://security-tracker.debian.org/tracker/

# Check Ubuntu security notices
# https://ubuntu.com/security/notices
```

## Practical case: automatic updates {#practical}

Complete procedure for a Debian/Ubuntu server:

```bash
# Step 1: Update everything first
sudo apt update && sudo apt full-upgrade -y

# Step 2: Install unattended-upgrades
sudo apt install unattended-upgrades apt-listchanges -y

# Step 3: Enable automatic upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Step 4: Verify configuration
cat /etc/apt/apt.conf.d/20auto-upgrades

# Step 5: Test with dry run
sudo unattended-upgrades --dry-run --debug

# Step 6: Install and run Lynis for baseline audit
sudo apt install lynis -y
sudo lynis audit system

# Step 7: Check if a reboot is required
[ -f /var/run/reboot-required ] && echo "Reboot required" || echo "No reboot needed"
```

> **Note:** After a kernel update, a reboot is required to apply the changes. Schedule regular maintenance windows.

## Going further {#next}

- [Advanced security](/en/help/hardening/advanced) — AppArmor, kernel parameters and log monitoring
- [Services and processes](/en/help/hardening/services) — check that the updated services are still necessary
- [GPG introduction](/en/help/gpg/introduction) — understanding the signatures that protect packages
