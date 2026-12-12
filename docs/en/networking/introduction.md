---
title: Introduction to networking
description: Computer networking fundamentals, essential vocabulary, network types, topologies and the client-server model.
---

## Why understand networking? {#why}

The network is the invisible foundation of every IT infrastructure. Every web request, every file transfer, every [SSH](/en/help/ssh/introduction) connection or every `git push` relies on networking mechanisms. Understanding these mechanisms lets you diagnose problems, secure your systems and design reliable architectures.

Whether you are a developer, a system administrator or a cybersecurity enthusiast, networking is a fundamental skill.

## Basic vocabulary {#vocabulary}

Before going further, here are the essential terms to master:

| Term            | Definition                                                                              |
| --------------- | --------------------------------------------------------------------------------------- |
| **Host**        | Any device connected to the network (computer, server, smartphone, printer)             |
| **Packet**      | Unit of data transmitted over the network, containing a header and a payload            |
| **Protocol**    | Set of rules that define how data is exchanged (TCP, HTTP, DNS, etc.)                   |
| **Port**        | Logical number (0-65535) that identifies a service on a machine (e.g. 80 for HTTP)      |
| **Interface**   | Network connection point of a host (Ethernet card `eth0`, Wi-Fi `wlan0`, loopback `lo`) |
| **IP address**  | Unique identifier of a host on a network (e.g. `192.168.1.10` in IPv4)                  |
| **MAC address** | Unique physical identifier of a network interface, burned into the hardware (48 bits)   |
| **Router**      | Device that interconnects networks and forwards packets between them                    |
| **Switch**      | Device that connects hosts within a single local network (LAN)                          |

## A brief history {#history}

| Year  | Event                                | Impact                                                           |
| ----- | ------------------------------------ | ---------------------------------------------------------------- |
| 1969  | ARPANET                              | First packet-switched network (4 nodes)                          |
| 1974  | TCP/IP (Cerf & Kahn)                 | Universal protocol that unifies heterogeneous networks           |
| 1983  | ARPANET switches to TCP/IP           | Birth of the Internet as we know it                              |
| 1989  | World Wide Web (Tim Berners-Lee)     | HTTP and HTML make the Internet accessible to the general public |
| 1995  | Commercial explosion of the Internet | Consumer ISPs, e-commerce, first browsers                        |
| 2000s | Wi-Fi, broadband, cloud              | Permanent connectivity, distributed services                     |
| 2010s | IPv6, IoT, 4G/5G                     | Explosion in the number of connected devices                     |

The founding idea of ARPANET was to create a **decentralized** network able to survive the loss of individual nodes, thanks to packet switching.

## Network types {#types}

Networks are classified by their geographic reach:

| Type    | Full name                 | Reach                       | Example                                 |
| ------- | ------------------------- | --------------------------- | --------------------------------------- |
| **PAN** | Personal Area Network     | A few meters                | Bluetooth between a phone and earbuds   |
| **LAN** | Local Area Network        | Building / campus           | Corporate network, home network         |
| **MAN** | Metropolitan Area Network | City / urban area           | Network of a large university campus    |
| **WAN** | Wide Area Network         | Country / continent / world | The Internet, a multinational's network |

> **Note**: The Internet is the largest WAN in the world. It is a network of networks interconnected by routers.

## Network topologies {#topologies}

The topology describes the physical or logical organization of the connections between hosts.

| Topology | Advantages                            | Disadvantages                            |
| -------- | ------------------------------------- | ---------------------------------------- |
| **Star** | Easy to manage, isolated failures     | Depends on the central node (switch/hub) |
| **Bus**  | Simple, little cabling                | Cable failure = whole network down       |
| **Ring** | Predictable throughput, no collisions | One node failing = ring broken           |
| **Mesh** | Very resilient, multiple paths        | Expensive, complex to manage             |

### Star topology (the most common)

```
                ┌───────────┐
                │   Switch  │
                └─────┬─────┘
        ┌─────────────┼─────────────┐
        │             │             │
  ┌─────┴────┐  ┌─────┴────┐  ┌─────┴────┐
  │  Host A  │  │  Host B  │  │  Host C  │
  └──────────┘  └──────────┘  └──────────┘
```

In a star network, each host is connected to a **central switch**. If a host fails, the others keep communicating. However, if the switch fails, the whole network is cut off.

### Mesh topology

```
  ┌──────────┐         ┌──────────┐
  │  Host A  ├─────────┤  Host B  │
  └────┬───┬─┘         └───┬───┬──┘
       │   └───────┐    ┌──┘   │
       │           │    │      │
  ┌────┴─────┐  ┌──┴────┴──┐   │
  │  Host D  ├──┤  Host C  ├───┘
  └──────────┘  └──────────┘
```

Each node is connected to several others, providing **redundant paths**. This is the fundamental principle of the Internet.

## Data flows {#dataflow}

### Client-server

The dominant model on the Internet. A **client** (browser, application) sends a request to a **server**, which processes it and responds.

```
┌───────────┐     HTTP request      ┌───────────┐
│   Client  │  ──────────────────>  │   Server  │
│  (Chrome) │  <──────────────────  │  (Nginx)  │
└───────────┘     HTML response     └───────────┘
```

Examples: web browsing, DNS queries, [SSH connection](/en/help/ssh/introduction), REST APIs.

### Peer-to-peer (P2P)

Each node is both a client and a server. There is no central point.

```
┌──────────┐            ┌──────────┐
│  Peer A  │  <──────>  │  Peer B  │
└────┬─────┘            └─────┬────┘
     │                        │
     │      ┌──────────┐      │
     └───>  │  Peer C  │  <───┘
            └──────────┘
```

Examples: BitTorrent, blockchain, some decentralized messaging protocols.

> **In practice**: Most modern services use the client-server model. P2P is mainly used for file sharing and decentralized systems.

## Going further {#next}

- [OSI and TCP/IP models](/en/help/networking/models) — the layers that structure network communications
- [Essential protocols](/en/help/networking/protocols) — TCP, UDP, HTTP, DNS and the fundamental protocols
- [IP addressing](/en/help/networking/addressing) — understand IP addresses, subnets and CIDR
