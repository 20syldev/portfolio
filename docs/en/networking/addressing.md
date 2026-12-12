---
title: IP addressing and subnets
description: IPv4 and IPv6 addresses, private and public ranges, CIDR notation, subnet masks and range calculation.
---

## Structure of an IPv4 address {#ipv4}

An IPv4 address is made of **4 bytes** (32 bits), written in dotted decimal notation. Each byte ranges from 0 to 255.

```
   192   .   168   .    1   .   10
    │         │         │        │
 byte 1    byte 2    byte 3   byte 4

 In binary: 11000000.10101000.00000001.00001010
```

An IP address is split into two parts:

- **Network part** — identifies the network (the left-hand bits)
- **Host part** — identifies the device on that network (the right-hand bits)

The **subnet mask** determines where the split happens.

## Private vs public addresses {#private-public}

Private addresses are reserved for local networks and are **not routable** on the Internet. [NAT](/en/help/networking/routing) takes care of the translation to a public address.

| Range                             | CIDR notation    | Number of addresses | Historical class |
| --------------------------------- | ---------------- | ------------------- | ---------------- |
| `10.0.0.0` – `10.255.255.255`     | `10.0.0.0/8`     | 16,777,216          | Class A          |
| `172.16.0.0` – `172.31.255.255`   | `172.16.0.0/12`  | 1,048,576           | Class B          |
| `192.168.0.0` – `192.168.255.255` | `192.168.0.0/16` | 65,536              | Class C          |

### Special addresses

| Address           | Role                                                      |
| ----------------- | --------------------------------------------------------- |
| `127.0.0.1`       | Loopback (localhost), the machine itself                  |
| `0.0.0.0`         | Default route / listen on all interfaces                  |
| `255.255.255.255` | Limited broadcast (send to everyone on the local network) |
| `169.254.x.x`     | APIPA (self-assigned when DHCP fails)                     |

## IPv6 {#ipv6}

IPv6 uses **128-bit** addresses, written in hexadecimal in groups of 4 characters separated by `:`.

```
2001:0db8:85a3:0000:0000:8a2e:0370:7334

// Simplified notation (remove leading zeros and compress :: for consecutive 0 groups)
2001:db8:85a3::8a2e:370:7334
```

| Criterion           | IPv4                   | IPv6                              |
| ------------------- | ---------------------- | --------------------------------- |
| Size                | 32 bits                | 128 bits                          |
| Number of addresses | ~4.3 billion           | ~3.4 × 10³⁸                       |
| Notation            | Dotted decimal         | Hexadecimal with `:`              |
| NAT required        | Yes (address shortage) | No (every device has a public IP) |
| Example             | `192.168.1.10`         | `2001:db8::1`                     |

> **Note**: IPv6 was designed to solve the IPv4 address shortage. Adoption is growing but IPv4 remains dominant thanks to NAT.

## CIDR notation {#cidr}

**CIDR** (Classless Inter-Domain Routing) notation indicates how many bits are reserved for the network part. It is written with a `/` followed by the number of network bits.

```
192.168.1.0/24

192.168.1.0        =  network address
/24                =  24 bits for the network, 8 bits for hosts
Mask               =  255.255.255.0
Available hosts    =  2⁸ - 2 = 254
```

We subtract 2 because the network address (all host bits set to 0) and the broadcast address (all host bits set to 1) cannot be assigned.

### Common masks

| CIDR  | Mask              | Number of hosts | Typical use                   |
| ----- | ----------------- | --------------- | ----------------------------- |
| `/8`  | `255.0.0.0`       | 16,777,214      | Very large networks           |
| `/16` | `255.255.0.0`     | 65,534          | Corporate networks            |
| `/24` | `255.255.255.0`   | 254             | Home network / small office   |
| `/25` | `255.255.255.128` | 126             | Medium subnet                 |
| `/26` | `255.255.255.192` | 62              | Small subnet                  |
| `/30` | `255.255.255.252` | 2               | Point-to-point link           |
| `/32` | `255.255.255.255` | 1               | Single host (loopback, route) |

## Subnet calculation {#subnetting}

For a given network, you can calculate:

- **Network address** — First address (host bits set to 0)
- **Broadcast address** — Last address (host bits set to 1)
- **Host range** — All the addresses between the two
- **Number of hosts** — 2^(host bits) - 2

### Example: `192.168.1.0/26`

```
Mask: /26 = 255.255.255.192
Host bits: 32 - 26 = 6
Number of hosts: 2⁶ - 2 = 62

Network address   :  192.168.1.0
First address     :  192.168.1.1
Last address      :  192.168.1.62
Broadcast         :  192.168.1.63
Next network      :  192.168.1.64/26
```

### Exercise

> **Question**: Given the network `10.0.0.0/20`, how many usable hosts are there?

<details>
<summary>Answer</summary>

Host bits = 32 - 20 = 12. Number of hosts = 2¹² - 2 = **4094**.

Range: `10.0.0.1` to `10.0.15.254`. Broadcast: `10.0.15.255`.

</details>

## Useful commands {#commands}

```bash
# Display IP addresses of all interfaces
ip addr show

# Show only IPv4 addresses
ip -4 addr show

# Show only IPv6 addresses
ip -6 addr show

# Legacy command (deprecated but still common)
ifconfig

# Assign a temporary IP address to an interface
sudo ip addr add 192.168.1.100/24 dev eth0

# Remove an IP address from an interface
sudo ip addr del 192.168.1.100/24 dev eth0
```

```bash
# Quick check: what is my public IP?
curl -s ifconfig.me

# What is my private IP?
hostname -I
```

## Going further {#next}

- [DNS in depth](/en/help/networking/dns) — how domain names are translated into IP addresses
- [Routing and NAT](/en/help/networking/routing) — how packets travel between networks
- [Network diagnostics](/en/help/networking/diagnostics) — check the IP configuration with `ip addr`, `ping` and more
