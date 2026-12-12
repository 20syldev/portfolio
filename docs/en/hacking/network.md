---
title: Network attacks
description: ARP spoofing, Man-in-the-Middle, DNS poisoning — understanding network attacks and defending against them with Wireshark, Ettercap and Bettercap.
---

## Overview {#intro}

Network attacks exploit weaknesses in communication protocols to intercept, modify or block traffic. Most target the lower layers of the OSI model (layers 2 and 3), where protocols were designed without authentication mechanisms.

> **Reminder**: These techniques require explicit authorization. Using them on a network without authorization is a criminal offense.

| Attack          | OSI layer     | Targeted protocol | Impact                           |
| --------------- | ------------- | ----------------- | -------------------------------- |
| ARP spoofing    | 2 (Data link) | ARP               | Interception of LAN traffic      |
| MITM            | 2-7           | Various           | Eavesdropping, data modification |
| DNS poisoning   | 7 (App.)      | DNS               | Redirection to a fake site       |
| LLMNR/NBT-NS    | 2-3           | LLMNR, NetBIOS    | Capturing NTLMv2 hashes          |
| DHCP starvation | 2             | DHCP              | Network denial of service        |

## ARP spoofing {#arp}

### How ARP works

**ARP** (Address Resolution Protocol) associates an IP address with a MAC address on a local network. It works by broadcast and **has no authentication at all**. See also the [documentation on network protocols](/en/help/networking/protocols).

```
Normal ARP resolution:
────────────────────────

┌────────────┐         "Who has 192.168.1.1?"        ┌────────────┐
│   Client   │  ────  ARP Request (broadcast)  ───>  │   Router   │
│   .1.100   │                                       │    .1.1    │
│  AA:AA:AA  │  <─────  ARP Reply (unicast)  ──────  │  BB:BB:BB  │
└────────────┘      "192.168.1.1 is BB:BB:BB"        └────────────┘
```

### ARP cache poisoning

The attacker sends fake ARP replies to associate its MAC address with the gateway's IP, thereby intercepting all the traffic.

```
ARP Spoofing:
──────────────

┌────────────┐                         ┌────────────┐
│   Client   │                         │   Router   │
│   .1.100   │                         │   .1.1     │
│  AA:AA:AA  │                         │  BB:BB:BB  │
└─────┬──────┘                         └──────┬─────┘
      │                                       │
      │  "192.168.1.1 is CC:CC:CC"            │  "192.168.1.100 is CC:CC:CC"
      │  (fake ARP reply)                      │  (fake ARP reply)
      │                                       │
      │            ┌─────────────┐            │
      └─────────>  │  Attacker   │  <─────────┘
                   │    .1.50    │
                   │   CC:CC:CC  │
                   └─────────────┘
             (intercepts all the traffic)
```

After the attack, traffic between the client and the router passes through the attacker's machine, which can read, modify or block it.

## Man-in-the-Middle (MITM) {#mitm}

A **MITM** attack places the attacker between two communicating parties. ARP spoofing is the most common vector on a local network, but it is not the only one.

### What the attacker can see

| Protocol      | Accessible data                    | Protected by TLS? |
| ------------- | ---------------------------------- | ----------------- |
| HTTP          | URLs, forms, cookies, full content | No                |
| FTP           | Credentials, transferred files     | No                |
| Telnet        | Everything (including passwords)   | No                |
| SMTP (no TLS) | Email content                      | No                |
| HTTPS         | Domain (SNI) only                  | Yes               |
| SSH           | Nothing (end-to-end encrypted)     | Yes               |

> **TLS/SSL encryption protects** against passive MITM (eavesdropping). But an attacker can attempt **SSL stripping** to force an unencrypted HTTP connection.

## DNS poisoning {#dns}

**DNS poisoning** (or DNS spoofing) consists of forging DNS responses to redirect a user to a fake IP address.

```
   Normal DNS:                              DNS poisoning:
   ──────────────                           ─────────────────

   Client ──> DNS ──> 93.184.216.34        Client ──> Poisoned DNS ──> 10.0.0.50
                       (legitimate IP)                                  (attacker's IP)
   Client ──> 93.184.216.34                 Client ──> 10.0.0.50
              (real site)                              (identical fake site)
```

**Attack vectors:**

- DNS server compromise
- DNS cache poisoning
- Modifying the `/etc/hosts` file or the machine's DNS settings
- DHCP spoofing (providing a fake DNS server)

## Tools {#tools}

### Ettercap {#ettercap}

**Ettercap** is a classic tool for MITM attacks via ARP spoofing.

```bash
# ARP spoofing between a target and the gateway (text mode)
sudo ettercap -T -q -i eth0 -M arp:remote /192.168.1.100// /192.168.1.1//

# With graphical interface
sudo ettercap -G

# Sniff passwords on the network
sudo ettercap -T -q -i eth0
```

### Bettercap {#bettercap}

**Bettercap** is the modern alternative to Ettercap, with a web interface and extensible modules.

```bash
# Start bettercap on the local network
sudo bettercap -iface eth0

# Inside bettercap interactive console:
# Discover hosts on the network
net.probe on

# Start ARP spoofing (full duplex)
set arp.spoof.fullduplex true
set arp.spoof.targets 192.168.1.100
arp.spoof on

# Sniff network traffic
net.sniff on

# DNS spoofing
set dns.spoof.domains example.com
set dns.spoof.address 10.0.0.50
dns.spoof on
```

### Wireshark {#wireshark}

**Wireshark** is the reference packet analyzer. It captures and decodes network traffic in real time.

```bash
# Capture packets on an interface (CLI alternative: tshark)
sudo wireshark

# CLI capture with tshark
sudo tshark -i eth0 -w capture.pcap
```

### Useful Wireshark filters

| Filter                          | Description                      |
| ------------------------------- | -------------------------------- |
| `http`                          | HTTP traffic only                |
| `dns`                           | DNS queries and responses        |
| `tcp.port == 80`                | Traffic on port 80               |
| `ip.addr == 192.168.1.100`      | Traffic from/to a specific IP    |
| `http.request.method == "POST"` | POST requests (forms, login)     |
| `tcp.flags.syn == 1`            | SYN packets (connection start)   |
| `arp`                           | ARP traffic (detecting spoofing) |
| `frame contains "password"`     | Searching for a word in packets  |

**Following a TCP stream**: Right-click on a packet → Follow → TCP Stream. Lets you reconstruct a full conversation (HTTP requests, emails, etc.).

### Responder {#responder}

**Responder** exploits Windows name resolution protocols (LLMNR, NBT-NS, mDNS) to capture NTLMv2 hashes.

```bash
# Start Responder to capture NTLMv2 hashes
sudo responder -I eth0 -rdw

# Captured hashes are saved in /usr/share/responder/logs/
# Then crack them with hashcat
hashcat -m 5600 ntlmv2_hash.txt /usr/share/wordlists/rockyou.txt
```

When a Windows machine cannot resolve a DNS name, it falls back to LLMNR/NBT-NS. Responder answers these requests and captures the authentication hashes.

## Defenses {#defenses}

| Attack           | Defense                                          |
| ---------------- | ------------------------------------------------ |
| ARP spoofing     | Static ARP, Dynamic ARP Inspection (DAI), 802.1X |
| MITM             | TLS/HTTPS everywhere, HSTS, certificate pinning  |
| DNS poisoning    | DNSSEC, DNS over HTTPS (DoH), DNS over TLS (DoT) |
| LLMNR/NBT-NS     | Disable LLMNR and NBT-NS via GPO                 |
| Passive sniffing | End-to-end encryption, VPN on public networks    |
| DHCP starvation  | DHCP snooping, port security                     |

## Practice: detecting ARP spoofing {#practice}

```bash
# Display ARP table
arp -a

# Look for duplicate MAC addresses (sign of ARP spoofing)
# If two IPs share the same MAC, something is wrong
arp -a | sort -t ' ' -k 4

# Example of normal ARP table:
# 192.168.1.1    at aa:bb:cc:dd:ee:ff [ether] on eth0
# 192.168.1.100  at 11:22:33:44:55:66 [ether] on eth0

# Example of ARP spoofing detected:
# 192.168.1.1    at cc:cc:cc:cc:cc:cc [ether] on eth0    ← same MAC!
# 192.168.1.50   at cc:cc:cc:cc:cc:cc [ether] on eth0    ← attacker

# Monitor ARP changes in real time
sudo arpwatch -i eth0
```

## Going further {#next}

- [Reconnaissance](/en/help/hacking/reconnaissance) — gathering network information about the target
- [Privilege escalation](/en/help/hacking/privesc) — escalating privileges after initial access
- [Toolkit](/en/help/hacking/tools) — Wireshark, Bettercap and other network tools
