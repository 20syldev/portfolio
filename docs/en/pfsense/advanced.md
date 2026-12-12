---
title: Advanced configuration
description: CARP high availability, multi-WAN, traffic shaping, pfSense hardening, backups and useful shell commands.
---

## High availability with CARP {#carp}

CARP (Common Address Redundancy Protocol) lets you set up two pfSense in failover: if the primary goes down, the secondary takes over automatically.

```
             Internet
                │
           ┌────┴─────┐
           │  Switch  │
           └─┬─────┬──┘
             │     │
  ┌──────────┴─┐ ┌─┴────────────┐
  │  pfSense   │ │   pfSense    │
  │  Primary   │ │  Secondary   │
  │  MASTER    │ │   BACKUP     │
  └──────┬─────┘ └───────┬──────┘
         │               │
 VIP: 192.168.1.1     (CARP)
         │
   ┌─────┴─────┐
   │   Local   │
   │  network  │
   └───────────┘
```

### Principles

| Concept              | Description                                              |
| -------------------- | -------------------------------------------------------- |
| **VIP (Virtual IP)** | IP address shared between the two pfSense (CARP)         |
| **MASTER**           | Active pfSense that answers traffic                      |
| **BACKUP**           | Standby pfSense, takes over if the MASTER is unavailable |
| **pfsync**           | State table synchronization between the two nodes        |
| **XMLRPC Sync**      | Configuration synchronization (rules, NAT, DHCP, etc.)   |

### Basic configuration

1. **Dedicated interfaces** — connect the two pfSense through a direct interface for pfsync
2. **Virtual IPs** — create CARP VIPs on each interface (WAN and LAN)
3. **Sync** — configure pfsync and XMLRPC on the MASTER

> **Note:** High availability requires identical (or very similar) hardware and rigorous network planning. It is mostly relevant in a production environment.

## Multi-WAN {#multi-wan}

Connect pfSense to several Internet providers for redundancy or load balancing.

```
    ISP 1                    ISP 2
      │                        │
 WAN1 (igb0)               WAN2 (igb2)
      │                        │
      └───────────┬────────────┘
                  │
            ┌─────┴─────┐
            │  pfSense  │
            └─────┬─────┘
                  │
              LAN (igb1)
```

### Gateway Groups

In **System > Routing > Gateway Groups**:

| Mode             | Configuration                        | Usage                             |
| ---------------- | ------------------------------------ | --------------------------------- |
| **Failover**     | WAN1 Tier 1, WAN2 Tier 2             | WAN2 takes over if WAN1 goes down |
| **Load Balance** | WAN1 Tier 1, WAN2 Tier 1             | Traffic split between the two     |
| **Mixed**        | WAN1 Tier 1 (x2 weight), WAN2 Tier 1 | Weighted distribution             |

### Applying the gateway group

1. Create the gateway group in **System > Routing > Gateway Groups**
2. Edit the LAN rules: in **Firewall > Rules > LAN**, edit the "allow all" rule
3. In **Advanced Options > Gateway**, select the gateway group instead of "Default"

> **Warning:** Some services (banking, persistent sessions) do not work well with load balancing because the source IP changes. Use specific rules to force these services onto a single WAN.

## Traffic shaping / QoS {#qos}

Traffic shaping lets you prioritize certain types of traffic (VoIP, gaming, video calls) and limit others (downloads, torrents).

### Limiters

Limiters enforce bandwidth limits. In **Firewall > Traffic Shaper > Limiters**:

| Parameter     | Example                       |
| ------------- | ----------------------------- |
| **Name**      | Download_Limit                |
| **Bandwidth** | 50 Mbit/s                     |
| **Mask**      | Source addresses (per client) |

Then assign the limiter in a firewall rule via **Advanced Options > In/Out pipe**.

### Wizard

pfSense includes a traffic shaping wizard in **Firewall > Traffic Shaper > Wizards**:

| Wizard             | Usage                                      |
| ------------------ | ------------------------------------------ |
| **Traffic Shaper** | Guided configuration of queues and rules   |
| **HFSC**           | Hierarchical Fair Service Curve (advanced) |

## pfSense hardening {#hardening}

Security measures to harden the pfSense installation.

### Security checklist

| Measure                               | Where to configure               | Priority |
| ------------------------------------- | -------------------------------- | -------- |
| Change the admin password             | System > User Manager            | Critical |
| Disable the WebGUI on WAN             | Checked by default (no WAN rule) | Critical |
| Force HTTPS for the WebGUI            | System > Advanced > Admin Access | High     |
| Change the WebGUI port (443 → custom) | System > Advanced > Admin Access | Medium   |
| Disable SSH (or restrict by IP)       | System > Advanced > Admin Access | High     |
| Enable the anti-lockout protection    | System > Advanced > Admin Access | High     |
| Block RFC1918 networks on WAN         | Interfaces > WAN                 | High     |
| Block bogon networks on WAN           | Interfaces > WAN                 | High     |
| Configure DNS over DoT/DoH            | Services > DNS Resolver          | Medium   |
| Enable DNSSEC                         | Services > DNS Resolver          | Medium   |
| Update regularly                      | System > Update                  | Critical |
| Schedule backups                      | Diagnostics > Backup & Restore   | High     |

### Restricting SSH access

If SSH is needed, in **System > Advanced > Admin Access**:

```
SSH:
  ├── Enable          : ✓
  ├── Auth Method     : Public Key Only
  ├── SSH Port        : 2222 (custom port)
  └── Allowed IPs     : Restrict via firewall rule
```

Then in **Firewall > Rules > LAN**:

```
Action      : Pass
Protocol    : TCP
Source      : 192.168.1.10 (admin PC only)
Destination : LAN address
Dest. Port  : 2222
Description : Allow SSH to pfSense from admin
```

### Creating additional users

Avoid using the `admin` account day to day. In **System > User Manager**:

| Parameter       | Recommendation              |
| --------------- | --------------------------- |
| **Username**    | Custom name (not "admin")   |
| **Group**       | admins (for full access)    |
| **Certificate** | Generate a user certificate |

## Backup and restore {#backup}

### Backing up the configuration

In **Diagnostics > Backup & Restore**:

| Option            | Description                               |
| ----------------- | ----------------------------------------- |
| **Backup Area**   | ALL (complete configuration)              |
| **Skip RRD data** | ✓ (reduces the size, graphs are optional) |
| **Encrypt**       | ✓ (encrypt the backup file)               |

The exported file is an XML file (`config-pfSense-YYYYMMDDHHMMSS.xml`).

> **Important:** Back up your configuration regularly, especially before updates. Store the backups outside pfSense (NAS, cloud, remote machine).

### Restoring

1. **Diagnostics > Backup & Restore > Restore**
2. Select the XML file
3. pfSense applies the configuration and restarts the services

### AutoConfigBackup (ACB)

pfSense Plus includes an automatic backup service in the Netgate cloud. For pfSense CE, automate backups with cron or a script.

## Useful shell commands {#shell}

Available through the console menu (option 8) or SSH.

### pf (Packet Filter)

```bash
# View loaded firewall rules
pfctl -sr

# View NAT rules
pfctl -sn

# View active states (connections)
pfctl -ss

# View state table statistics
pfctl -si

# Clear all states (drops all connections — use with caution)
pfctl -F state

# View specific states for an IP
pfctl -ss | grep 192.168.1.50
```

### Network

```bash
# View interface configuration
ifconfig

# View routing table
netstat -rn

# DNS lookup using pfSense resolver
drill google.com @127.0.0.1

# ARP table (MAC to IP mappings)
arp -a

# View DHCP leases
cat /var/dhcpd/var/db/dhcpd.leases
```

### System

```bash
# System information
uname -a

# Disk usage
df -h

# Memory usage
top -b -n 1 | head -5

# View running services
sockstat -4 -l

# Restart a service
/etc/rc.restart_webgui
```

### pfSense PHP shell

```bash
# Launch pfSense PHP shell (option 12 in console)
# Useful for advanced operations

# Example: reload all firewall rules
pfSsh.php playback svc restart pf

# Example: reload DNS resolver
pfSsh.php playback svc restart unbound
```

## Updates {#updates}

### Checking for updates

In **System > Update**:

- pfSense automatically checks whether updates are available
- Always **back up the configuration before** updating
- Read the release notes to identify breaking changes

### Update best practices

1. Back up the configuration (Diagnostics > Backup & Restore)
2. Read the release notes
3. Plan the maintenance (possible downtime)
4. Apply the update (System > Update)
5. Check the services after the reboot
6. Test connectivity from each network

## Going further {#next}

- [Introduction to pfSense](/en/help/pfsense/introduction) — back to the fundamentals
- [pfSense firewall](/en/help/pfsense/firewall) — advanced rules and floating rules
- [Monitoring](/en/help/pfsense/monitoring) — monitor the system's health
- [Securing SSH](/en/help/hardening/ssh) — general SSH best practices
