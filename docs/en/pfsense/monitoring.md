---
title: Monitoring and logs
description: Monitor pfSense, read system and firewall logs, use monitoring packages (pfBlockerNG, Suricata, ntopng) and export syslog.
---

## Dashboard {#dashboard}

The pfSense dashboard (the WebGUI home page) shows the system status in real time through configurable widgets.

### Recommended widgets

| Widget                 | Information displayed                         |
| ---------------------- | --------------------------------------------- |
| **System Information** | Uptime, CPU, RAM, pfSense version             |
| **Interfaces**         | Status and traffic of each interface          |
| **Gateways**           | Gateway latency and availability              |
| **Traffic Graphs**     | Real-time bandwidth graphs                    |
| **Firewall Logs**      | Latest firewall log entries                   |
| **Services Status**    | Status of the services (DHCP, DNS, VPN, etc.) |
| **WireGuard**          | Status of the tunnels and connected peers     |

To customize the dashboard: click **+** at the top right to add widgets, and drag and drop them to rearrange.

## System logs {#logs}

Logs are available in **Status > System Logs**.

### Log categories

| Tab          | Content                                             |
| ------------ | --------------------------------------------------- |
| **System**   | Startup, shutdown, system errors                    |
| **Firewall** | Blocked and allowed packets (if logging is enabled) |
| **DHCP**     | Lease assignments and renewals                      |
| **DNS**      | DNS queries (if logging is enabled in Unbound)      |
| **VPN**      | WireGuard, OpenVPN, IPsec connections               |
| **Gateway**  | Gateway state changes                               |
| **Resolver** | Detailed DNS Resolver logs                          |

### Filtering the firewall logs

In **Status > System Logs > Firewall**:

```
 ┌─────────────────────────────────────────────────────────────────────────┐
 │  Filters:                                                               │
 │  Interface: [WAN ▼]  Action: [Block ▼]  Protocol: [Any ▼]               │
 │                                                                         │
 │  Date/Time         │ Action │ Interface │ Source         │ Destination  │
 │  ──────────────────┼────────┼───────────┼────────────────┼────────────  │
 │  2025-03-10 14:23  │ Block  │ WAN       │ 45.33.32.156   │ WAN:22       │
 │  2025-03-10 14:22  │ Block  │ WAN       │ 185.220.101.4  │ WAN:443      │
 │  2025-03-10 14:21  │ Block  │ WAN       │ 91.240.118.50  │ WAN:3389     │
 └─────────────────────────────────────────────────────────────────────────┘
```

> **Tip:** Enable logging on the important block rules. Firewall logs are essential for identifying intrusion attempts and troubleshooting connectivity problems.

### Logging settings

In **Status > System Logs > Settings**:

| Parameter                     | Recommendation                      |
| ----------------------------- | ----------------------------------- |
| **Log packets by default**    | ✓ (logs blocked packets by default) |
| **Log entries to show**       | 500-1000                            |
| **Reverse display**           | ✓ (most recent entries first)       |
| **Log firewall rule matches** | Normal (or Verbose for debugging)   |

## Graphs and statistics {#graphs}

### Traffic Graphs

In **Status > Traffic Graph**: real-time traffic graphs per interface.

### Monitoring

In **Status > Monitoring**: historical graphs (CPU, memory, traffic, states, etc.) with time range selection.

| Graph            | Purpose                                         |
| ---------------- | ----------------------------------------------- |
| **System**       | CPU, memory, processes                          |
| **Traffic**      | Bandwidth per interface                         |
| **Packet Types** | TCP/UDP/ICMP breakdown                          |
| **Quality**      | Latency and packet loss per gateway             |
| **States**       | Number of active connections in the state table |

## Monitoring packages {#packages}

### pfBlockerNG

Advanced DNS and IP filtering. Blocks ads, trackers, malware and malicious networks.

**Installation:** System > Package Manager > pfBlockerNG-devel

| Feature            | Description                                 |
| ------------------ | ------------------------------------------- |
| **DNSBL**          | DNS blocking (similar to Pi-hole)           |
| **IP Lists**       | Blocking via IP lists (GeoIP, threat feeds) |
| **GeoIP Blocking** | Block traffic by country                    |
| **Feeds**          | Community blocklists (auto-updated)         |
| **Reports**        | Detailed blocking statistics                |

Recommended DNSBL lists:

| List                   | Content           |
| ---------------------- | ----------------- |
| **EasyList**           | Ads               |
| **EasyPrivacy**        | Trackers          |
| **Steven Black Hosts** | Ads + malware     |
| **Malware Domains**    | Malicious domains |

### Suricata / Snort (IDS/IPS)

Intrusion detection and prevention systems that analyze network traffic in real time.

| Criterion       | Suricata                              | Snort                        |
| --------------- | ------------------------------------- | ---------------------------- |
| **Performance** | Multi-threaded (better on multi-core) | Single-threaded              |
| **Rules**       | ET Open, Snort rules                  | Snort rules (community/paid) |
| **Recommended** | ✓ (for most cases)                    | More mature                  |

> **Warning:** IDS/IPS can use a lot of resources (CPU, RAM). On modest hardware, enable it only on the WAN interface and with a reduced rule set.

### ntopng

In-depth network traffic analysis with graphical visualization.

- Flow identification by application, protocol, host
- Top talkers (devices that use the most bandwidth)
- Detailed traffic history
- Alerts on abnormal behavior

> **Note:** ntopng needs extra RAM (2+ GB recommended). It is optional but very useful for understanding traffic patterns.

## Syslog export {#syslog}

To centralize logs on an external server (Graylog, ELK, Splunk, syslog-ng).

In **Status > System Logs > Settings > Remote Logging Options**:

| Parameter                  | Example                        |
| -------------------------- | ------------------------------ |
| **Enable Remote Logging**  | ✓                              |
| **Source Address**         | Any                            |
| **IP Protocol**            | IPv4                           |
| **Remote Log Servers**     | 192.168.1.50:514               |
| **Remote Syslog Contents** | Firewall Events, System Events |

```
pfSense  ────  syslog (UDP 514)  ────>  Log server
                                        (Graylog, ELK, etc.)
```

> **Tip:** Exporting logs to a dedicated server lets you keep them longer, analyze them with powerful tools and protect them if pfSense is compromised.

## Alerts {#alerts}

### Built-in notifications

In **System > Advanced > Notifications**:

| Method       | Description           |
| ------------ | --------------------- |
| **SMTP**     | Email alerts          |
| **Growl**    | Desktop notifications |
| **Telegram** | Via custom script     |

### Events to monitor

- Gateway state change (WAN down/up)
- High CPU/RAM usage
- Available updates
- Expiring certificates
- Failed VPN connections

## Going further {#next}

- [Advanced configuration](/en/help/pfsense/advanced) — high availability, multi-WAN, hardening
- [pfSense firewall](/en/help/pfsense/firewall) — optimize rules using the logs
- [WireGuard VPN](/en/help/pfsense/vpn) — monitor VPN connections
