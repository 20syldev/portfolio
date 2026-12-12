---
title: Linux firewall
description: UFW and iptables configuration, packet filtering, inbound and outbound rules, securing a server's network.
---

## The role of a firewall {#role}

A firewall filters inbound and outbound network traffic according to defined rules. Without a firewall, every service listening on the network is reachable from the outside.

```
   Internet                         Server
      │                                │
      │      ┌──────────────────┐      │
      ├───>  │     Firewall     │───>  │  Port 22  (SSH)      ✓ Allowed
      │      │                  │      │
      ├───>  │    Filtering     │───>  │  Port 80  (HTTP)     ✓ Allowed
      │      │      rules       │      │
      ├───>  │                  │──X   │  Port 3306 (MySQL)   ✗ Blocked
      │      │                  │      │
      ├───>  │                  │──X   │  Port 6379 (Redis)   ✗ Blocked
      │      └──────────────────┘      │
```

The firewall acts as a gatekeeper: only explicitly allowed traffic gets through.

## Netfilter architecture {#netfilter}

On Linux, packet filtering is handled by **Netfilter**, a framework built into the kernel. The userspace tools (`iptables`, `nftables`, `ufw`) are interfaces for configuring Netfilter.

```
    Incoming packet
         │
         ▼
    ┌─────────┐         ┌─────────────┐         ┌──────────┐
    │  INPUT  │  ────>  │    Local    │  ────>  │  OUTPUT  │  ────>  Outgoing packet
    └─────────┘         │   process   │         └──────────┘
         │              └─────────────┘
         │
         ▼
   ┌───────────┐
   │  FORWARD  │  ───>  Routed packet (to another network)
   └───────────┘
```

| Chain     | Role                                              |
| --------- | ------------------------------------------------- |
| `INPUT`   | Packets destined for the server itself            |
| `OUTPUT`  | Packets sent by the server                        |
| `FORWARD` | Packets passing through the server (routing, NAT) |

## UFW — Uncomplicated Firewall {#ufw}

UFW is the recommended simplified interface for managing the firewall on Debian/Ubuntu. It automatically generates the corresponding iptables rules.

### Enabling and status

```bash
# Enable the firewall
sudo ufw enable

# Check status and rules
sudo ufw status verbose

# Disable (not recommended in production)
sudo ufw disable
```

> **Warning:** Before enabling UFW, make sure you allow SSH, otherwise you will be locked out of the server: `sudo ufw allow 22/tcp` then `sudo ufw enable`.

### Default policy

```bash
# Deny all incoming traffic by default
sudo ufw default deny incoming

# Allow all outgoing traffic by default
sudo ufw default allow outgoing
```

This is the foundation of a healthy firewall: block everything inbound, then open only what is necessary.

### Allowing traffic

```bash
# Allow by port number
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow by service name
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https

# Allow from a specific IP only
sudo ufw allow from 192.168.1.100 to any port 22

# Allow from a subnet
sudo ufw allow from 192.168.1.0/24 to any port 3306

# Allow a port range
sudo ufw allow 6000:6100/tcp
```

### Blocking traffic

```bash
# Deny a specific port
sudo ufw deny 23/tcp

# Deny from a specific IP
sudo ufw deny from 203.0.113.42

# Reject (sends a response instead of silently dropping)
sudo ufw reject 25/tcp
```

| Action   | Behavior                                              |
| -------- | ----------------------------------------------------- |
| `deny`   | Silently ignores the packet (drop)                    |
| `reject` | Refuses the packet and sends a response to the sender |
| `allow`  | Allows the packet                                     |

> **Note:** `deny` is preferable to `reject` for connections from the Internet. A `reject` confirms to the attacker that the port exists but is protected, whereas a `deny` reveals nothing.

### Deleting rules

```bash
# List rules with numbers
sudo ufw status numbered

# Delete by number
sudo ufw delete 3

# Delete by rule specification
sudo ufw delete allow 80/tcp
```

### UFW logs

```bash
# Enable logging
sudo ufw logging on

# Set log level (low, medium, high, full)
sudo ufw logging medium

# View firewall logs
sudo journalctl -f | grep UFW
```

## UFW / iptables equivalents {#ufw-vs-iptables}

| Action              | UFW                                          | iptables                                                        |
| ------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| Allow SSH           | `ufw allow 22/tcp`                           | `iptables -A INPUT -p tcp --dport 22 -j ACCEPT`                 |
| Block an IP         | `ufw deny from 1.2.3.4`                      | `iptables -A INPUT -s 1.2.3.4 -j DROP`                          |
| Allow from a subnet | `ufw allow from 10.0.0.0/8 to any port 3306` | `iptables -A INPUT -s 10.0.0.0/8 -p tcp --dport 3306 -j ACCEPT` |
| Default deny policy | `ufw default deny incoming`                  | `iptables -P INPUT DROP`                                        |
| List rules          | `ufw status numbered`                        | `iptables -L -n --line-numbers`                                 |
| Delete a rule       | `ufw delete 3`                               | `iptables -D INPUT 3`                                           |

## iptables basics {#iptables}

For cases where UFW is not enough, iptables offers complete granular control.

### Structure of a rule

```bash
iptables -A INPUT -p tcp --dport 22 -s 192.168.1.0/24 -j ACCEPT
#         │   │    │        │        │                 │
#         │ Chain  │       Port   Source IP          Target
#     Append      Protocol
```

### Targets (actions)

| Target   | Description                                       |
| -------- | ------------------------------------------------- |
| `ACCEPT` | Allows the packet                                 |
| `DROP`   | Silently ignores the packet                       |
| `REJECT` | Refuses the packet with an ICMP message           |
| `LOG`    | Logs the packet (then continues to the next rule) |

### Common examples

```bash
# Allow established connections (essential!)
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow loopback
iptables -A INPUT -i lo -j ACCEPT

# Allow SSH from specific subnet
iptables -A INPUT -p tcp --dport 22 -s 192.168.1.0/24 -j ACCEPT

# Allow HTTP/HTTPS
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# Drop everything else
iptables -A INPUT -j DROP

# Save rules (Debian/Ubuntu)
sudo iptables-save > /etc/iptables/rules.v4
```

> **Important:** iptables rules are evaluated in order. The first rule that matches is applied. Put the most specific rules first.

## nftables — the successor {#nftables}

**nftables** has been gradually replacing iptables since Linux kernel 3.13. It offers a unified syntax and better performance.

```bash
# Check if nftables is available
nft --version

# List current rules
sudo nft list ruleset
```

On recent distributions (Debian 11+, Ubuntu 22.04+), iptables is often a wrapper around nftables (`iptables-nft`). UFW keeps working with both backends.

> **Tip:** If you use UFW, switching to nftables is transparent. UFW handles the abstraction for you.

## Practical case: web server {#practical}

A typical web server only needs three open ports:

```bash
# Reset to clean state
sudo ufw reset

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (from admin network only if possible)
sudo ufw allow from 192.168.1.0/24 to any port 22 proto tcp

# Allow HTTP and HTTPS from anywhere
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Verify
sudo ufw status verbose
```

```
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), disabled (routed)

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW IN    192.168.1.0/24
80/tcp                     ALLOW IN    Anywhere
443/tcp                    ALLOW IN    Anywhere
```

Everything else (MySQL 3306, Redis 6379, etc.) is automatically blocked by the `deny incoming` policy.

## Going further {#next}

- [Services and processes](/en/help/hardening/services) — identify which ports should stay open
- [Securing SSH](/en/help/hardening/ssh) — harden the service listening on port 22
- [SSH security](/en/help/ssh/security) — Fail2Ban and SSH access restrictions
- [pfSense firewall](/en/help/pfsense/firewall) — packet filtering on a dedicated appliance
