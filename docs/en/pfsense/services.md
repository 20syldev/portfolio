---
title: pfSense services
description: Configure pfSense services (DHCP Server, DNS Resolver, DNS Forwarder, NTP) and follow best practices.
---

## Overview {#overview}

pfSense includes several essential network services that save you from deploying dedicated servers.

```
┌──────────────────────────────────────────────────────┐
│                      pfSense                         │
│                                                      │
│   ┌──────────┐   ┌─────────────┐   ┌─────────────┐   │
│   │   DHCP   │   │    DNS      │   │     NTP     │   │
│   │  Server  │   │  Resolver   │   │    Server   │   │
│   │          │   │  (Unbound)  │   │             │   │
│   └──────────┘   └─────────────┘   └─────────────┘   │
│                                                      │
│   IP address        Name             Time            │
│   assignment      resolution     synchronization     │
└──────────────────────────────────────────────────────┘
```

## DHCP Server {#dhcp}

The DHCP server automatically assigns IP addresses to the devices on the network. It is configured per interface in **Services > DHCP Server**.

### Basic configuration

| Parameter       | Description                       | Example           |
| --------------- | --------------------------------- | ----------------- |
| **Enable**      | Enable DHCP on this interface     | ✓                 |
| **Range From**  | Start of the address range        | 192.168.1.100     |
| **Range To**    | End of the address range          | 192.168.1.200     |
| **DNS Servers** | DNS servers handed out to clients | (empty = pfSense) |
| **Gateway**     | Gateway handed out to clients     | (empty = pfSense) |
| **Domain Name** | Local domain                      | home.lan          |
| **Lease Time**  | DHCP lease duration (seconds)     | 86400 (24h)       |

> **Note:** Leaving the DNS and Gateway fields empty means pfSense offers itself. This is the recommended behavior — clients use pfSense as their DNS and gateway.

### Recommended address range

For a 192.168.1.0/24 network:

| Range       | Usage                                  |
| ----------- | -------------------------------------- |
| .1          | pfSense (gateway)                      |
| .2 - .49    | Reserved for static IPs (servers)      |
| .50 - .99   | Reserved for DHCP reservations         |
| .100 - .200 | Dynamic DHCP range                     |
| .201 - .254 | Reserved (printers, network equipment) |

### Static reservations (Static Mappings)

DHCP reservations always assign the same IP to a device identified by its MAC address.

In **Services > DHCP Server > [Interface] > DHCP Static Mappings**:

| Parameter       | Example                       |
| --------------- | ----------------------------- |
| **MAC Address** | `00:1a:2b:3c:4d:5e`           |
| **IP Address**  | 192.168.1.50                  |
| **Hostname**    | web-server                    |
| **Description** | Web server static reservation |

> **Tip:** Prefer DHCP reservations to static IPs configured directly on the machines. This centralizes address management in pfSense.

### Viewing active leases

In **Status > DHCP Leases**:

```
┌────────────────────────────────────────────────────────────────┐
│  IP Address     │  MAC Address        │  Hostname  │  Status   │
│  ───────────────┼─────────────────────┼────────────┼─────────  │
│  192.168.1.101  │  00:1a:2b:3c:4d:5e  │  laptop    │  Active   │
│  192.168.1.102  │  aa:bb:cc:dd:ee:ff  │  phone     │  Active   │
│  192.168.1.103  │  11:22:33:44:55:66  │  desktop   │  Expired  │
└────────────────────────────────────────────────────────────────┘
```

## DNS Resolver vs DNS Forwarder {#dns}

pfSense offers two mutually exclusive DNS services.

| Criterion        | DNS Resolver (Unbound)    | DNS Forwarder (dnsmasq)      |
| ---------------- | ------------------------- | ---------------------------- |
| **How it works** | Full recursive resolution | Forwarding to upstream DNS   |
| **Performance**  | Slower (first query)      | Faster (cache + forward)     |
| **Privacy**      | Better (no third party)   | Depends on the upstream DNS  |
| **DNS over TLS** | Natively supported        | No                           |
| **DNSSEC**       | Supported                 | No                           |
| **Cache**        | Yes                       | Yes                          |
| **Recommended**  | General use               | Simple networks, performance |

> **Recommendation:** The DNS Resolver (Unbound) is enabled by default and recommended. It resolves names directly against the root servers without relying on a third party.

### Configuring the DNS Resolver

In **Services > DNS Resolver**:

| Parameter                | Recommended value                   |
| ------------------------ | ----------------------------------- |
| **Enable**               | ✓                                   |
| **Listen Port**          | 53                                  |
| **Network Interfaces**   | All                                 |
| **DNSSEC**               | ✓ (validates DNS signatures)        |
| **DNS Query Forwarding** | ☐ (disabled = recursive resolution) |
| **TLS for forwarding**   | ✓ (if forwarding is enabled)        |

### DNS over TLS (forwarding mode)

To use the DNS Resolver in forwarding mode with encryption:

1. Enable **DNS Query Forwarding** and **Use SSL/TLS for outgoing DNS**
2. Configure the upstream servers in **System > General Setup**:

| Server     | IP      | TLS Hostname       |
| ---------- | ------- | ------------------ |
| Cloudflare | 1.1.1.1 | cloudflare-dns.com |
| Quad9      | 9.9.9.9 | dns.quad9.net      |
| Google     | 8.8.8.8 | dns.google         |

### Overrides (Host and Domain)

Overrides let you resolve local names without a dedicated DNS server.

**Host Overrides** — map a name to an IP:

| Host    | Domain   | IP Address   | Description     |
| ------- | -------- | ------------ | --------------- |
| nas     | home.lan | 192.168.1.50 | NAS Synology    |
| printer | home.lan | 192.168.1.60 | Network printer |
| proxmox | home.lan | 192.168.1.10 | Hypervisor      |

Result: `nas.home.lan` resolves to `192.168.1.50`.

**Domain Overrides** — redirect an entire domain to another DNS server:

| Domain     | DNS server IP | Description                 |
| ---------- | ------------- | --------------------------- |
| corp.local | 10.0.0.5      | Forward to Active Directory |

## NTP Server {#ntp}

pfSense acts as an NTP server to synchronize the clock of every device on the network.

In **Services > NTP**:

| Parameter       | Recommended value                |
| --------------- | -------------------------------- |
| **Interface**   | LAN (and other interfaces)       |
| **NTP Servers** | 0.pfsense.pool.ntp.org (default) |

> **Why it matters:** An out-of-sync clock can cause authentication failures (Kerberos, TLS certificates), inconsistent logs and VPN problems.

## Best practices {#best-practices}

- **DHCP** — always reserve the IPs of servers and network equipment
- **DNS** — use the DNS Resolver with DNSSEC enabled
- **NTP** — check that pfSense is synchronized (Status > NTP)
- **Naming** — use a consistent local domain (`.lan`, `.local`, `.home`)
- **Logs** — monitor the DHCP leases to detect unknown devices

## Going further {#next}

- [WireGuard VPN](/en/help/pfsense/vpn) — remote access to the network
- [Monitoring](/en/help/pfsense/monitoring) — monitor the services
- [Network protocols](/en/help/networking/protocols) — understand DNS, DHCP, NTP in detail
