---
title: Essential protocols
description: TCP, UDP, HTTP, DNS, DHCP, ARP and ICMP — role, how they work and practical commands for each protocol.
---

## TCP vs UDP {#tcp-udp}

The two Transport layer protocols are **TCP** (Transmission Control Protocol) and **UDP** (User Datagram Protocol). They have opposite philosophies.

| Criterion    | TCP                                  | UDP                               |
| ------------ | ------------------------------------ | --------------------------------- |
| Reliability  | Yes (acknowledgment, retransmission) | No (best-effort)                  |
| Connection   | Connection-oriented (handshake)      | Connectionless                    |
| Packet order | Guaranteed                           | Not guaranteed                    |
| Overhead     | High (20-60 byte header)             | Low (8 byte header)               |
| Flow control | Yes (sliding window)                 | No                                |
| Typical use  | Web (HTTP), email, SSH, FTP          | Streaming, DNS, VoIP, video games |

> **In short**: TCP when reliability is critical, UDP when speed matters more than reliability.

## The TCP 3-way handshake {#handshake}

Before any data exchange, TCP establishes a connection in three steps:

```
 ┌──────────┐                                   ┌───────────┐
 │  Client  │                                   │  Server   │
 └────┬─────┘                                   └─────┬─────┘
      │                                               │
      │  ───────────  1. SYN (seq=100)  ───────────>  │
      │                                               │
      │  <────  2. SYN-ACK (seq=300, ack=101)  ─────  │
      │                                               │
      │  ───────  3. ACK (seq=101, ack=301)  ──────>  │
      │                                               │
      │             Connection established            │
      │  <═══════════════   Data   ═══════════════>   │
```

1. **SYN** — The client sends a segment with the SYN flag and an initial sequence number
2. **SYN-ACK** — The server replies with SYN + ACK, its own sequence number and the acknowledgment
3. **ACK** — The client confirms. The connection is established, data can flow

Closing the connection uses a similar process with the **FIN** and **ACK** flags (4-way teardown).

## Key protocols {#key-protocols}

### HTTP / HTTPS (Application layer) {#http}

| Property  | Value                                   |
| --------- | --------------------------------------- |
| Port      | 80 (HTTP) / 443 (HTTPS)                 |
| OSI layer | 7 — Application                         |
| Transport | TCP                                     |
| Role      | Hypertext transfer protocol for the Web |

HTTP is the protocol of the Web. HTTPS adds a [TLS](/en/help/cryptography/introduction) encryption layer to protect data in transit. Each request contains a method (`GET`, `POST`, `PUT`, `DELETE`), a path and headers.

### DNS (Application layer) {#dns}

| Property  | Value                                       |
| --------- | ------------------------------------------- |
| Port      | 53                                          |
| OSI layer | 7 — Application                             |
| Transport | UDP (simple queries) / TCP (zone transfers) |
| Role      | Resolving domain names into IP addresses    |

DNS translates `google.com` into `142.250.74.206`. It is the phone book of the Internet. See [DNS in depth](/en/help/networking/dns) for more details.

### DHCP (Application layer) {#dhcp}

| Property  | Value                                         |
| --------- | --------------------------------------------- |
| Port      | 67 (server) / 68 (client)                     |
| OSI layer | 7 — Application                               |
| Transport | UDP                                           |
| Role      | Automatic assignment of IP addresses to hosts |

DHCP automatically assigns an IP address, a subnet mask, a default gateway and a DNS server to every device that connects to the network. The process follows four steps: **DORA** (Discover, Offer, Request, Acknowledge).

### ARP (Network layer) {#arp}

| Property  | Value                                     |
| --------- | ----------------------------------------- |
| Port      | None (layer 2/3 protocol)                 |
| OSI layer | 3 — Network                               |
| Transport | Directly over Ethernet                    |
| Role      | Resolving IP addresses into MAC addresses |

ARP (Address Resolution Protocol) finds the MAC address associated with an IP address on a local network. The host sends an ARP broadcast: "Who has IP 192.168.1.1?", and the owner replies with its MAC address.

```bash
# Display the ARP cache
arp -a

# Send an ARP request manually
arping 192.168.1.1
```

### ICMP (Network layer) {#icmp}

| Property  | Value                              |
| --------- | ---------------------------------- |
| Port      | None (encapsulated in IP)          |
| OSI layer | 3 — Network                        |
| Transport | Directly inside IP                 |
| Role      | Network control and error messages |

ICMP is used by `ping` (Echo Request / Echo Reply) and `traceroute` (TTL exceeded). It is not a transport protocol, but a **diagnostic** protocol.

```bash
# Test connectivity to a host
ping -c 4 192.168.1.1

# Trace the route to a destination
traceroute google.com
```

## Well-known ports {#ports}

| Port  | Protocol | Service                          |
| ----- | -------- | -------------------------------- |
| 20/21 | TCP      | FTP (data / control)             |
| 22    | TCP      | [SSH](/en/help/ssh/introduction) |
| 23    | TCP      | Telnet (obsolete)                |
| 25    | TCP      | SMTP (sending emails)            |
| 53    | UDP/TCP  | [DNS](/en/help/networking/dns)   |
| 67/68 | UDP      | DHCP (server / client)           |
| 80    | TCP      | HTTP                             |
| 110   | TCP      | POP3 (receiving emails)          |
| 143   | TCP      | IMAP (receiving emails)          |
| 443   | TCP      | HTTPS                            |
| 993   | TCP      | IMAPS (secure IMAP)              |
| 3306  | TCP      | MySQL                            |
| 5432  | TCP      | PostgreSQL                       |
| 8080  | TCP      | Alternative HTTP (proxy, dev)    |

> **Port ranges**: 0-1023 = well-known ports (reserved), 1024-49151 = registered ports, 49152-65535 = dynamic/ephemeral ports.

## Useful commands {#commands}

```bash
# Observe active TCP connections
ss -tuln

# Capture HTTP traffic on port 80
sudo tcpdump -i any port 80 -n

# Show which process uses a specific port
ss -tlnp | grep :443

# Test an HTTP endpoint
curl -I https://example.com

# Display DNS resolution
dig example.com
```

## Going further {#next}

- [DNS in depth](/en/help/networking/dns) — DNS hierarchy, record types, recursive resolution
- [IP addressing](/en/help/networking/addressing) — IPv4/IPv6 addresses, subnets and CIDR
- [Network diagnostics](/en/help/networking/diagnostics) — complete toolbox for network troubleshooting
