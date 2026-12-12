---
title: DNS in depth
description: How DNS works, its hierarchy, recursive and iterative resolution, record types and diagnostic tools.
---

## What is DNS? {#intro}

**DNS** (Domain Name System) is the system that translates human-readable domain names (`google.com`) into [IP addresses](/en/help/networking/addressing) that machines understand (`142.250.74.206`). Without DNS, you would have to memorize an IP address for every website.

DNS runs on **port 53**, mainly over [UDP](/en/help/networking/protocols) for simple queries and over TCP for zone transfers and large responses.

## DNS hierarchy {#hierarchy}

DNS is organized as a hierarchical tree. Each level of the hierarchy is managed by different servers.

```
                        ┌─────────┐
                        │  root   │     Root servers
                        └────┬────┘   13 sets worldwide
             ┌───────────────┼───────────────┐
             │               │               │
        ┌────┴───┐       ┌───┴───┐       ┌───┴──┐
        │  .com  │       │  .fr  │       │ .org │      TLD servers
        └────┬───┘       └───┬───┘       └──────┘   (Top-Level Domain)
        ┌────┴─────────┐     └──────────────────┐
  ┌─────┴────────┐   ┌─┴─────────────┐   ┌──────┴────────┐
  │  google.com  │   │  example.com  │   │  my-site.fr   │   Authoritative servers
  └──────────────┘   └───────────────┘   └───────────────┘
```

1. **Root servers** — 13 sets of servers (A to M) spread around the world. They know the TLD servers.
2. **TLD servers** — Manage the top-level domains (`.com`, `.fr`, `.org`). They know the authoritative servers.
3. **Authoritative servers** — Hold the actual DNS records of the domain (IP addresses, mail servers, etc.).

## DNS resolution {#resolution}

When you type `www.example.com` in your browser, here is what happens:

```
 ┌──────────────┐                      ┌──────────────────────┐
 │    Client    │  ──  1. Query    ─>  │  Recursive resolver  │
 │  (browser)   │                      │      (ISP/local)     │
 └──────────────┘                      └───────────┬──────────┘
        ▲                                          │
        │                                          │      ┌────────────┐
        │           2. Who handles .com?           ├───>  │    Root    │
        │           3. Here is the TLD             │  <───│            │
        │                                          │      └────────────┘
        │                                          │      ┌────────────┐
        │       4. Who handles example.com?        ├───>  │  TLD .com  │
        │       5. Here is the auth server         │  <───│            │
        │                                          │      └────────────┘
        │                                          │      ┌───────────────┐
        │       6. What is the IP of www?          ├───>  │ Authoritative │
        │       7. 93.184.216.34                   │  <───│  example.com  │
        │                                          │      └───────────────┘
        │                                          │
        └─────────────  8. Response  ──────────────┘
```

### Recursive vs iterative

| Type          | How it works                                          | Who does the work?       |
| ------------- | ----------------------------------------------------- | ------------------------ |
| **Recursive** | The resolver makes all the queries for the client     | The resolver (ISP/local) |
| **Iterative** | The server answers with a referral to the next server | The client itself        |

In practice, the client makes a **recursive** query to the resolver, which then performs **iterative** queries against the DNS hierarchy.

## Record types {#records}

| Type      | Full name          | Role                                           | Example                                        |
| --------- | ------------------ | ---------------------------------------------- | ---------------------------------------------- |
| **A**     | Address            | Maps a name to an IPv4 address                 | `example.com → 93.184.216.34`                  |
| **AAAA**  | IPv6 Address       | Maps a name to an IPv6 address                 | `example.com → 2606:2800:220:1:...`            |
| **CNAME** | Canonical Name     | Alias from one name to another name            | `www.example.com → example.com`                |
| **MX**    | Mail Exchange      | Mail server of the domain                      | `example.com → mail.example.com (priority 10)` |
| **TXT**   | Text               | Text data (SPF, DKIM, verification)            | `v=spf1 include:_spf.google.com ~all`          |
| **NS**    | Name Server        | Authoritative DNS servers of the domain        | `example.com → ns1.example.com`                |
| **SOA**   | Start of Authority | Information about the DNS zone (admin, serial) | Serial number, TTL, admin email                |
| **PTR**   | Pointer            | Reverse resolution (IP → name)                 | `34.216.184.93 → example.com`                  |
| **SRV**   | Service            | Location of a service (port, priority)         | `_sip._tcp.example.com → sip.example.com:5060` |

## DNS cache and TTL {#caching}

To avoid walking the whole hierarchy on every query, DNS responses are **cached** at several levels:

1. **Browser cache** — Chrome and Firefox keep resolutions in memory
2. **System cache** — `systemd-resolved` or `dnsmasq` on Linux
3. **Resolver cache** — The DNS server of the ISP or the company

The **TTL** (Time To Live) indicates how long (in seconds) a record can be cached before being re-checked.

```bash
# Check the TTL of a DNS record
dig example.com | grep -A1 "ANSWER SECTION"

# example.com.      3600    IN    A    93.184.216.34
#                    ^^^^
#                    TTL = 3600 seconds (1 hour)
```

> **Warning**: A TTL that is too high slows down the propagation of DNS changes. A TTL that is too low increases the load on DNS servers. A value of 300-3600 seconds is common.

## Useful commands {#commands}

### `dig` (DNS Information Groper)

The most complete tool for querying DNS:

```bash
# Basic query (A record)
dig example.com

# Query a specific record type
dig example.com MX
dig example.com AAAA
dig example.com TXT

# Short output (just the answer)
dig +short example.com

# Query a specific DNS server
dig @8.8.8.8 example.com

# Trace the full resolution path
dig +trace example.com

# Reverse DNS lookup
dig -x 93.184.216.34
```

### `nslookup`

Simpler than `dig`, available everywhere including on Windows:

```bash
# Basic lookup
nslookup example.com

# Query a specific DNS server
nslookup example.com 8.8.8.8

# Query a specific record type
nslookup -type=MX example.com
```

### `host`

The most concise:

```bash
# Basic lookup
host example.com

# Reverse lookup
host 93.184.216.34

# Query specific record type
host -t MX example.com
```

## DNS security {#security}

DNS is an old protocol, designed without security. Several attacks exist:

| Attack                  | Description                                                  |
| ----------------------- | ------------------------------------------------------------ |
| **DNS Spoofing**        | Injecting fake DNS responses to redirect to a malicious site |
| **DNS Cache Poisoning** | Corrupting a resolver's cache with fake records              |
| **DNS Tunneling**       | Using DNS to exfiltrate data (covert channel)                |

Countermeasures include **DNSSEC** (cryptographic signatures of records), **DNS over HTTPS** (DoH) and **DNS over TLS** (DoT), which encrypt DNS queries.

## Going further {#next}

- [Essential protocols](/en/help/networking/protocols) — TCP, UDP and the fundamental network protocols
- [Routing and NAT](/en/help/networking/routing) — how packets find their way across the network
- [Network diagnostics](/en/help/networking/diagnostics) — `dig`, `nslookup` and the other troubleshooting tools
