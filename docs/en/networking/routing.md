---
title: Routing and NAT
description: Routing tables, default gateway, static and dynamic routing, NAT/PAT and diagnostic tools.
---

## What is routing? {#intro}

**Routing** is the process that determines the path a packet must take to reach its destination. When you send a packet to an [IP address](/en/help/networking/addressing) that is not on your local network, your system hands it to the **router**, which forwards it hop by hop until it reaches the destination.

Each router along the way consults its **routing table** to decide which next router (next hop) to send the packet to.

## Default gateway {#gateway}

The **default gateway** is the router to which your system sends any packet destined for a network it does not know. It is the "exit" from your local network to the Internet.

```
┌────────────────┐          ┌───────────────┐          ┌────────────┐
│    Your PC     │  ─────>  │    Router     │  ─────>  │  Internet  │
│  192.168.1.10  │          │  192.168.1.1  │          └────────────┘
└────────────────┘          │   (gateway)   │
                            └───────────────┘
```

```bash
# Display default gateway
ip route | grep default

# Example output
# default via 192.168.1.1 dev eth0 proto dhcp metric 100
```

## Routing table {#routing-table}

The routing table contains the rules that tell the system where to send each packet depending on its destination.

```bash
# Display the routing table
ip route show
```

```
default via 192.168.1.1 dev eth0 proto dhcp metric 100
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.10 metric 100
172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1
```

| Column       | Meaning                                              |
| ------------ | ---------------------------------------------------- |
| `default`    | Default route (everything that matches nothing else) |
| `via`        | Address of the next router (next hop)                |
| `dev`        | Network interface used                               |
| `proto`      | Origin of the route (dhcp, kernel, static)           |
| `scope link` | Directly connected network (no router needed)        |
| `src`        | Source address used for outgoing packets             |
| `metric`     | Route priority (lower = higher priority)             |

### Reading the table

To decide where to send a packet, the system follows this algorithm:

1. Go through all the routes, from the most specific prefix to the least specific
2. The first route whose network matches the destination address is used
3. If no route matches, use the `default` route

> **Example**: A packet to `172.17.0.5` will take the `172.17.0.0/16 dev docker0` route, because it is the most specific match. A packet to `8.8.8.8` will take the `default via 192.168.1.1` route.

## Static vs dynamic routing {#static-dynamic}

| Type        | Description                                     | Usage                             |
| ----------- | ----------------------------------------------- | --------------------------------- |
| **Static**  | Routes manually configured by the administrator | Small networks, fixed routes      |
| **Dynamic** | Routes learned automatically through protocols  | Large networks, changing topology |

### Dynamic routing protocols

| Protocol | Type            | Usage                                  |
| -------- | --------------- | -------------------------------------- |
| **RIP**  | Distance-vector | Small networks (max 15 hops), obsolete |
| **OSPF** | Link-state      | Corporate networks                     |
| **BGP**  | Path-vector     | Inter-provider routing (Internet)      |

> **BGP** (Border Gateway Protocol) is the protocol that makes the Internet work. It handles routing between the autonomous systems (AS) of the different providers.

```bash
# Add a static route
sudo ip route add 10.0.0.0/24 via 192.168.1.254

# Delete a static route
sudo ip route del 10.0.0.0/24

# Add a default gateway
sudo ip route add default via 192.168.1.1
```

## NAT (Network Address Translation) {#nat}

**NAT** allows several devices on a private network to share a single public IP address to access the Internet. This is why your home network works with [private addresses](/en/help/networking/addressing) (`192.168.x.x`) even though it only has a single public IP assigned by the ISP.

```
         Private network                 Internet
  ┌────────────────────────┐       ┌────────────────────────┐
  │                        │       │                        │
  │   PC A: 192.168.1.10   │       │                        │
  │   PC B: 192.168.1.11   ├───────┤      Public IP         │
  │   PC C: 192.168.1.12   │  NAT  │      203.0.113.45      │
  │                        │       │                        │
  │  Router: 192.168.1.1   │       │    ───> Web server     │
  └────────────────────────┘       └────────────────────────┘

  PC A (192.168.1.10:54321) ─ NAT ─>  203.0.113.45:54321  ──>  google.com
  PC B (192.168.1.11:49876) ─ NAT ─>  203.0.113.45:49876  ──>  google.com
```

The router maintains a **NAT translation table** that maps each internal connection (private IP + port) to a port on the public IP.

## PAT (Port Address Translation) {#pat}

**PAT** (also called NAT overload) is the most common form of NAT. It uses **port numbers** to tell apart the connections of several devices that share the same public IP.

| Source IP (internal) | Source port | Translated IP (public) | Translated port |
| -------------------- | ----------- | ---------------------- | --------------- |
| `192.168.1.10`       | 54321       | `203.0.113.45`         | 54321           |
| `192.168.1.11`       | 54321       | `203.0.113.45`         | 61042           |
| `192.168.1.12`       | 80          | `203.0.113.45`         | 33501           |

> **Why NAT exists**: IPv4 only provides ~4.3 billion addresses, which is not enough for all connected devices. NAT works around this shortage. [IPv6](/en/help/networking/addressing) solves this problem by offering a virtually unlimited address space.

## Traceroute {#traceroute}

`traceroute` (or `tracepath`) lets you visualize the path a packet takes to reach its destination. It uses the **TTL** (Time To Live) field of the IP header.

```bash
# Trace the path to a destination
traceroute google.com
```

```
traceroute to google.com (142.250.74.206), 30 hops max, 60 byte packets
 1  192.168.1.1 (192.168.1.1)       1.234 ms  1.102 ms  1.045 ms
 2  10.0.0.1 (10.0.0.1)             5.678 ms  5.432 ms  5.321 ms
 3  isp-router.example.net          12.345 ms  12.234 ms  12.123 ms
 4  * * *
 5  par21s17-in-f14.1e100.net       18.765 ms  18.654 ms  18.543 ms
```

- Each line = one **hop**, that is, one router crossed
- `* * *` = the router does not respond (ICMP filtered by a firewall)
- The times show the round-trip latency to that router

```bash
# Alternative that doesn't require root
tracepath google.com

# UDP-based traceroute (default on Linux)
traceroute google.com

# ICMP-based traceroute (like Windows tracert)
sudo traceroute -I google.com
```

## Going further {#next}

- [IP addressing](/en/help/networking/addressing) — IPv4/IPv6 addresses, subnets and CIDR notation
- [Network diagnostics](/en/help/networking/diagnostics) — complete toolbox for network troubleshooting
- [Introduction to networking](/en/help/networking/introduction) — fundamental vocabulary and concepts
