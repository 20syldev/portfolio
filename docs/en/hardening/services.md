---
title: Services and processes
description: Audit running services, identify open ports, disable what is unnecessary and monitor suspicious processes.
---

## Why audit services? {#why}

Every running service is a potential entry point. A service listening on the network can be exploited if a vulnerability is discovered. The rule is simple: **if you don't need it, disable it**.

A standard Linux installation often enables services that are useless on a production server: CUPS (printing), Avahi (network discovery), Bluetooth, etc. These services increase the attack surface without adding any value.

## Listing running services {#list-services}

### Running services

```bash
# List all running services
systemctl list-units --type=service --state=running
```

```
UNIT                        LOAD   ACTIVE SUB     DESCRIPTION
cron.service                loaded active running Regular background program processing
fail2ban.service            loaded active running Fail2Ban Service
networking.service          loaded active running Raise network interfaces
nginx.service               loaded active running A high performance web server
ssh.service                 loaded active running OpenBSD Secure Shell server
ufw.service                 loaded active running Uncomplicated firewall
```

### Services enabled at boot

```bash
# List all enabled services (start at boot)
systemctl list-unit-files --type=service --state=enabled
```

This is the list that matters most: an enabled service will restart automatically after a reboot, even if you stopped it manually.

### Detailed information about a service

```bash
# Detailed status of a service
systemctl status nginx.service

# Check if a service is enabled
systemctl is-enabled cups.service

# Show all properties
systemctl show nginx.service
```

## Checking open ports {#open-ports}

An open port means a process is listening and waiting for connections. Identify every open port and check whether it is legitimate.

```bash
# List all listening TCP ports with process names
sudo ss -tlnp
```

```
State   Recv-Q  Send-Q  Local Address:Port  Peer Address:Port  Process
LISTEN  0       128     0.0.0.0:22          0.0.0.0:*          users:(("sshd",pid=1234))
LISTEN  0       511     0.0.0.0:80          0.0.0.0:*          users:(("nginx",pid=5678))
LISTEN  0       511     0.0.0.0:443         0.0.0.0:*          users:(("nginx",pid=5678))
LISTEN  0       128     127.0.0.1:3306      0.0.0.0:*          users:(("mysqld",pid=9012))
```

```bash
# List all listening ports (TCP and UDP)
sudo ss -tulnp

# Alternative with netstat
sudo netstat -tlnp
```

| Column           | Description                                            |
| ---------------- | ------------------------------------------------------ |
| `Local Address`  | Listening address and port                             |
| `0.0.0.0:port`   | Listens on all interfaces (reachable from the outside) |
| `127.0.0.1:port` | Listens locally only (not reachable from the outside)  |
| `Process`        | Name and PID of the process                            |

> **Key point:** A service listening on `0.0.0.0` is reachable from any network interface. If the service does not need to be reachable from the outside (like MySQL), configure it to listen on `127.0.0.1` only.

## Disabling unnecessary services {#disable}

### Stop and disable

```bash
# Stop a service immediately
sudo systemctl stop cups.service

# Prevent it from starting at boot
sudo systemctl disable cups.service

# Both at once
sudo systemctl disable --now cups.service
```

### Masking a service

`mask` goes further than `disable`: it prevents the service from being started, even manually or as a dependency of another service.

```bash
# Mask a service (strongest form of disable)
sudo systemctl mask cups.service

# Unmask if needed later
sudo systemctl unmask cups.service
```

| Action    | Effect                                                |
| --------- | ----------------------------------------------------- |
| `stop`    | Stops the service now (can be restarted)              |
| `disable` | No longer launched at boot (can be started manually)  |
| `mask`    | Impossible to start, even manually or as a dependency |

## Commonly unnecessary services {#unnecessary}

On a typical production server (web, database), these services can generally be disabled:

| Service             | Description                  | Why disable it                             |
| ------------------- | ---------------------------- | ------------------------------------------ |
| `cups.service`      | Printing system              | Useless on a server                        |
| `avahi-daemon`      | mDNS network discovery       | Useless in production, exposes information |
| `bluetooth.service` | Bluetooth stack              | Useless on a server                        |
| `ModemManager`      | Modem management             | Useless without a modem                    |
| `NetworkManager`    | Graphical network management | Replaced by `systemd-networkd` on a server |
| `whoopsie`          | Ubuntu crash reporting       | Sends data to Canonical                    |
| `apport`            | Crash reporting              | Useless in production, consumes resources  |
| `snapd`             | Snap package manager         | If you don't use snaps                     |
| `multipathd`        | Multipath I/O                | Useless without a SAN                      |

```bash
# Disable all unnecessary services at once
for svc in cups avahi-daemon bluetooth ModemManager whoopsie apport; do
    sudo systemctl disable --now "$svc.service" 2>/dev/null
done
```

> **Warning:** Always check that a service is not a critical dependency before disabling it. Use `systemctl list-dependencies --reverse service.service` to see what depends on it.

## Process management {#processes}

### Listing processes

```bash
# List all processes with details
ps aux

# Interactive process viewer
htop

# Process tree (see parent/child relationships)
ps auxf
```

### Identifying suspicious processes

```bash
# Processes running as root
ps aux | grep "^root" | grep -v "\[.*\]"

# Processes consuming the most CPU
ps aux --sort=-%cpu | head -20

# Processes consuming the most memory
ps aux --sort=-%mem | head -20

# Processes with network connections
sudo ss -tlnp | awk '{print $NF}' | sort -u
```

Warning signs to watch for:

- Processes with unusual or random names
- Unidentified root processes
- Processes consuming abnormal amounts of resources
- Network processes on unexpected ports

### Terminating a process

```bash
# Graceful termination
kill PID

# Force kill (use only if graceful fails)
kill -9 PID

# Kill by name
pkill process-name
```

## Practical case: post-install audit {#practical}

Here is a complete audit procedure for an Ubuntu/Debian server:

```bash
# Step 1: List all running services
systemctl list-units --type=service --state=running

# Step 2: List all listening ports
sudo ss -tlnp

# Step 3: List enabled services
systemctl list-unit-files --type=service --state=enabled

# Step 4: Identify and disable unnecessary services
for svc in cups avahi-daemon bluetooth ModemManager whoopsie apport snapd; do
    if systemctl is-active "$svc.service" &>/dev/null; then
        echo "Disabling: $svc"
        sudo systemctl disable --now "$svc.service"
    fi
done

# Step 5: Verify ports again
sudo ss -tlnp

# Step 6: Check for services listening on 0.0.0.0 that should be local only
sudo ss -tlnp | grep "0.0.0.0"
```

### What must stay active (typical web server)

| Service               | Port    | Needed? | Note                                                              |
| --------------------- | ------- | ------- | ----------------------------------------------------------------- |
| `ssh`                 | 22      | Yes     | Remote access (hardened via [SSH config](/en/help/hardening/ssh)) |
| `nginx` / `apache2`   | 80, 443 | Yes     | Web server                                                        |
| `cron`                | —       | Yes     | Scheduled tasks                                                   |
| `fail2ban`            | —       | Yes     | Brute-force protection                                            |
| `ufw`                 | —       | Yes     | [Firewall](/en/help/hardening/firewall)                           |
| `systemd-timesyncd`   | —       | Yes     | Time synchronization                                              |
| `unattended-upgrades` | —       | Yes     | [Automatic updates](/en/help/hardening/updates)                   |

Everything else must be evaluated and disabled if not necessary.

## Going further {#next}

- [Linux firewall](/en/help/hardening/firewall) — block access to the ports that remain open
- [Updates and audit](/en/help/hardening/updates) — keep the remaining services up to date and auditable
- [Advanced security](/en/help/hardening/advanced) — AppArmor to confine the remaining services
