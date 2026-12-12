---
title: Introduction to pfSense
description: An overview of pfSense, the open source firewall/router appliance built on FreeBSD, its use cases and how it compares with the alternatives.
---

## What is pfSense? {#intro}

pfSense is an open source distribution based on **FreeBSD** that turns a standard computer into a complete firewall and router. Developed since 2004, it offers enterprise-grade features through an intuitive web interface (WebGUI).

```
┌─────────────────────────────────────────────────────────────────────┐
│                             pfSense                                 │
│                                                                     │
│   ┌────────────┐  ┌───────────┐  ┌─────────────┐  ┌──────────────┐  │
│   │  Firewall  │  │  Router   │  │     VPN     │  │   Services   │  │
│   │  stateful  │  │    NAT    │  │  WireGuard  │  │  DHCP / DNS  │  │
│   └────────────┘  └───────────┘  └─────────────┘  └──────────────┘  │
│                                                                     │
│   Base: FreeBSD       Interface: WebGUI       License: Apache 2.0   │
└─────────────────────────────────────────────────────────────────────┘
```

pfSense is used in homelabs as well as in small and medium businesses, thanks to its reliability and flexibility.

## Why choose pfSense? {#why}

- **Open source** — auditable source code, active community, extensive documentation
- **Free** — the Community (CE) edition is entirely free
- **Enterprise features** — VPN, high availability (CARP), multi-WAN, IDS/IPS
- **Complete web interface** — configuration, monitoring and logs from the browser
- **Extensible** — package system to add features (pfBlockerNG, Suricata, ntopng)
- **Stable** — based on FreeBSD, known for its network robustness

## Main features {#features}

| Feature               | Description                                                        |
| --------------------- | ------------------------------------------------------------------ |
| **Stateful firewall** | Packet filtering with connection tracking                          |
| **NAT**               | Port forwarding, 1:1 NAT, outbound NAT                             |
| **VPN**               | WireGuard, OpenVPN, IPsec — site-to-site and remote access tunnels |
| **DHCP / DNS**        | DHCP server, DNS Resolver (Unbound), DNS Forwarder                 |
| **High availability** | Failover with CARP, configuration synchronization                  |
| **Multi-WAN**         | Load balancing and failover between several Internet connections   |
| **Traffic shaping**   | QoS, limiters, bandwidth management                                |
| **Monitoring**        | Real-time logs, graphs, syslog export                              |
| **IDS/IPS**           | Intrusion detection and prevention via Suricata or Snort           |

## Typical topology {#topology}

A classic deployment with pfSense as the gateway between the Internet and the local network:

```
           ┌──────────────┐
           │   Internet   │
           └───────┬──────┘
                   │
               WAN (igb0)
                   │
      ┌────────────┴───────────┐
      │         pfSense        │
      │                        │
      │   Firewall / Router    │
      │    DHCP / DNS / VPN    │
      └───┬────────────────┬───┘
          │                │
      LAN (igb1)       OPT1 (igb2)
          │                │
   ┌──────┴──────┐  ┌──────┴─────┐
   │    Local    │  │  Servers   │
   │   network   │  │    DMZ     │
   │  192.168.1  │  │  10.0.0.0  │
   └─────────────┘  └────────────┘
```

- **WAN** — Internet-facing interface (public IP or DHCP from the ISP)
- **LAN** — local network for workstations
- **OPT / DMZ** — isolated network for exposed servers (optional)

## pfSense vs alternatives {#comparison}

| Criterion      | pfSense CE      | OPNsense                   | Sophos XG (Home)  |
| -------------- | --------------- | -------------------------- | ----------------- |
| Base           | FreeBSD         | FreeBSD (HardenedBSD fork) | Proprietary Linux |
| License        | Apache 2.0      | BSD 2-Clause               | Free (limited)    |
| Interface      | WebGUI (PHP)    | WebGUI (Python/MVC)        | WebGUI            |
| WireGuard      | Via package     | Built in natively          | No                |
| Packages       | Large ecosystem | Large ecosystem            | Limited           |
| Community      | Very large      | Growing                    | Medium            |
| REST API       | Limited         | Complete                   | Yes               |
| Updates        | Regular         | Frequent                   | Automatic         |
| Documentation  | Excellent       | Good                       | Good              |
| Learning curve | Medium          | Medium                     | Low               |

> **Note:** OPNsense is a fork of pfSense (2015) with a modernized interface and a more complete REST API. The choice between the two often comes down to personal preference. pfSense has the advantage of maturity and the size of its community.

## pfSense editions {#editions}

| Edition            | Price | Usage                                 |
| ------------------ | ----- | ------------------------------------- |
| **Community (CE)** | Free  | Homelab, personal use, small business |
| **Plus**           | Paid  | Commercial support, advanced features |

The CE edition is more than enough for personal use or a homelab.

## Going further {#next}

- [Installing pfSense](/en/help/pfsense/installation) — install and configure pfSense
- [Network interfaces](/en/help/pfsense/interfaces) — configure WAN, LAN, VLANs
- [Introduction to networking](/en/help/networking/introduction) — fundamentals of computer networking
- [Linux firewall](/en/help/hardening/firewall) — comparison with Linux software firewalls
