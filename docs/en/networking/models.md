---
title: OSI and TCP/IP models
description: The OSI and TCP/IP layered models, data encapsulation and the mapping between layers.
---

## Why layered models? {#why}

Networks are complex: hardware, cables, electrical signals, protocols, applications. To manage this complexity, communication is split into **independent layers**, each with a precise role. Each layer talks to the layer directly above and below it, without worrying about the details of the others.

Two models coexist: the **OSI** model (theoretical, 7 layers) and the **TCP/IP** model (practical, 4 layers).

## The OSI model {#osi}

The OSI (Open Systems Interconnection) model is a reference model created by ISO in 1984. It has **7 layers**:

| #   | Layer        | Role                                               | Protocols / examples     | PDU (data unit)                |
| --- | ------------ | -------------------------------------------------- | ------------------------ | ------------------------------ |
| 7   | Application  | Interface with the user                            | HTTP, FTP, SMTP, DNS     | Data                           |
| 6   | Presentation | Data format, encryption, compression               | TLS/SSL, JPEG, ASCII     | Data                           |
| 5   | Session      | Session management (opening, maintaining, closing) | NetBIOS, RPC             | Data                           |
| 4   | Transport    | Transmission reliability, flow control             | TCP, UDP                 | Segment (TCP) / Datagram (UDP) |
| 3   | Network      | Logical addressing and routing                     | IP, ICMP, ARP            | Packet                         |
| 2   | Data Link    | Physical addressing, media access                  | Ethernet, Wi-Fi (802.11) | Frame                          |
| 1   | Physical     | Transmission of raw bits over the medium           | Cables, signals, fiber   | Bits                           |

> **Mnemonic** (top to bottom): **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing — Application, Presentation, Session, Transport, Network, Data Link, Physical.

### Layer details

**Layer 7 — Application**: this is the layer closest to the user. It does not refer to the application itself (Chrome, Firefox) but to the protocol it uses (HTTP, DNS, SMTP).

**Layer 4 — Transport**: ensures end-to-end data delivery. [TCP](/en/help/networking/protocols) guarantees reliability (retransmission, ordering), [UDP](/en/help/networking/protocols) favors speed.

**Layer 3 — Network**: handles [IP addressing](/en/help/networking/addressing) and the [routing](/en/help/networking/routing) of packets between different networks.

**Layer 2 — Data Link**: handles communication within a single local network via MAC addresses.

## The TCP/IP model {#tcpip}

The TCP/IP model (also called the Internet model) is the model actually used. It has **4 layers**:

| #   | Layer          | Role                           | Protocols                 |
| --- | -------------- | ------------------------------ | ------------------------- |
| 4   | Application    | Application protocols          | HTTP, DNS, SSH, FTP, SMTP |
| 3   | Transport      | End-to-end communication       | TCP, UDP                  |
| 2   | Internet       | Addressing and routing         | IP, ICMP, ARP             |
| 1   | Network Access | Physical transmission and link | Ethernet, Wi-Fi, PPP      |

The TCP/IP model merges OSI layers 5, 6 and 7 into a single Application layer, and layers 1 and 2 into a single Network Access layer.

## OSI / TCP/IP mapping {#comparison}

```
          OSI                             TCP/IP
  ┌─────────────────┐
  │   Application   │
  ├─────────────────┤             ┌─────────────────┐
  │  Presentation   │  ────────>  │   Application   │
  ├─────────────────┤             └─────────────────┘
  │     Session     │
  ├─────────────────┤             ┌─────────────────┐
  │    Transport    │  ────────>  │    Transport    │
  ├─────────────────┤             └─────────────────┘
  │     Network     │             ┌─────────────────┐
  │                 │  ────────>  │     Internet    │
  ├─────────────────┤             └─────────────────┘
  │    Data Link    │             ┌─────────────────┐
  ├─────────────────┤  ────────>  │  Network Access │
  │    Physical     │             └─────────────────┘
  └─────────────────┘
```

| Criterion        | OSI                     | TCP/IP                            |
| ---------------- | ----------------------- | --------------------------------- |
| Number of layers | 7                       | 4                                 |
| Origin           | ISO (theoretical, 1984) | DARPA (practical, 1970s)          |
| Usage            | Teaching reference      | Real implementation               |
| Merged layers    | —                       | 5+6+7 → Application, 1+2 → Access |
| Flexibility      | More detailed           | Simpler and more pragmatic        |

## Encapsulation {#encapsulation}

When an application sends data, each layer **wraps** the data from the layer above with its own header. This is **encapsulation**.

```
Application layer     │  Data                                                             │
                      └───────────────────────────────────────────────────────────────────┘

Transport layer       │  TCP header   │  Data                                             │
                      └───────────────┴───────────────────────────────────────────────────┘

Network layer         │  IP header    │  TCP header   │  Data                             │
                      └───────────────┴───────────────┴───────────────────────────────────┘

Data Link layer       │  ETH header   │  IP header    │  TCP header   │  Data     │  FCS  │
                      └───────────────┴───────────────┴───────────────┴───────────┴───────┘
```

- Each layer adds its **header** containing the information it needs to work
- The Data Link layer also adds an **FCS** (Frame Check Sequence) at the end to verify the integrity of the frame
- On reception, the reverse process takes place: this is **decapsulation**

## Decapsulation {#decapsulation}

On reception, each layer reads its header, removes it, and passes the data to the layer above. Each layer only processes the information that concerns it.

```
Receiving an Ethernet frame
  →  Data Link layer: checks the FCS, reads the MAC address, removes the Ethernet header
  →  Network layer: reads the IP address, removes the IP header
  →  Transport layer: reads the port, removes the TCP header
  →  Application layer: receives the raw data
```

## In practice {#practice}

Which layer do these tools and protocols work at?

| Tool / Protocol                  | OSI layer        | TCP/IP layer   |
| -------------------------------- | ---------------- | -------------- |
| `ping` (ICMP)                    | 3 — Network      | Internet       |
| HTTP / HTTPS                     | 7 — Application  | Application    |
| ARP                              | 3 — Network      | Internet       |
| TCP                              | 4 — Transport    | Transport      |
| Ethernet cable                   | 1 — Physical     | Network Access |
| Switch                           | 2 — Data Link    | Network Access |
| Router                           | 3 — Network      | Internet       |
| [SSH](/en/help/ssh/introduction) | 7 — Application  | Application    |
| [DNS](/en/help/networking/dns)   | 7 — Application  | Application    |
| TLS                              | 6 — Presentation | Application    |

## Going further {#next}

- [Essential protocols](/en/help/networking/protocols) — TCP, UDP, HTTP, DNS and the key network protocols
- [IP addressing](/en/help/networking/addressing) — IPv4/IPv6 addresses, subnets and CIDR notation
- [Network diagnostics](/en/help/networking/diagnostics) — practical tools to analyze each layer
