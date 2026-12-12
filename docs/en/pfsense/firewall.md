---
title: pfSense firewall
description: pfSense filtering rules, aliases, NAT, port forwarding, floating rules and security best practices.
---

## Filtering logic {#logic}

pfSense uses **pf** (Packet Filter), the native FreeBSD firewall. Rules are evaluated **per interface**, in order, and the **first match** applies.

```
 Incoming packet on the interface
          │
          ▼
     Rule 1  ─────  Match?  ──────  Yes  ──>  Action (Pass/Block)
          │
         No
          │
          ▼
     Rule 2  ─────  Match?  ──────  Yes  ──>  Action (Pass/Block)
          │
         No
          │
          ▼
        (...)
          │
          ▼
     Default rule  ──────────────────────>  Block (deny all)
```

> **Important:** Rules are evaluated on **incoming** traffic on the interface. For LAN-to-Internet traffic, rules are configured on the LAN interface (not WAN).

### Default rules

| Interface | Default rule                                            |
| --------- | ------------------------------------------------------- |
| **WAN**   | Everything is blocked inbound (except reply traffic)    |
| **LAN**   | Everything is allowed (rule "Default allow LAN to any") |
| **OPTx**  | Everything is blocked (no default rule)                 |

## Creating a rule {#create}

In **Firewall > Rules**, select the interface then **+ Add**:

| Parameter       | Description                                 | Example              |
| --------------- | ------------------------------------------- | -------------------- |
| **Action**      | Pass, Block or Reject                       | Pass                 |
| **Interface**   | Interface the rule applies to               | LAN                  |
| **Direction**   | In (inbound) or Out (outbound, rarely used) | In                   |
| **Protocol**    | TCP, UDP, TCP/UDP, ICMP, Any                | TCP                  |
| **Source**      | Source address or network                   | LAN net              |
| **Destination** | Destination address or network              | Any                  |
| **Dest. Port**  | Port or port range                          | 443 (HTTPS)          |
| **Description** | Descriptive text (recommended)              | Allow HTTPS from LAN |
| **Log**         | Log the matching packets                    | ☐                    |

### Example: allowing web traffic from the LAN

```
Action      : Pass
Interface   : LAN
Protocol    : TCP
Source      : LAN net
Destination : Any
Dest. Port  : 80, 443
Description : Allow HTTP/HTTPS from LAN
```

### Example: allowing ping (ICMP)

```
Action      : Pass
Interface   : LAN
Protocol    : ICMP
ICMP Type   : Echo Request
Source      : LAN net
Destination : Any
Description : Allow ping from LAN
```

## Aliases {#aliases}

Aliases group IP addresses, networks or ports under a single name. They simplify rule management.

In **Firewall > Aliases**:

| Type           | Example name   | Content                     |
| -------------- | -------------- | --------------------------- |
| **Host(s)**    | `Admin_PCs`    | 192.168.1.10, 192.168.1.11  |
| **Network(s)** | `Trusted_Nets` | 192.168.1.0/24, 10.0.0.0/24 |
| **Port(s)**    | `Web_Ports`    | 80, 443, 8080               |
| **URL**        | `Blocklist`    | URL of an IP list to block  |

```
┌────────────────────────────────────────────────┐
│  Alias: Web_Ports                              │
│  Type: Port(s)                                 │
│  Values: 80, 443, 8080                         │
│                                                │
│  Used in:                                      │
│  Rule: Pass TCP LAN net → Any port Web_Ports   │
└────────────────────────────────────────────────┘
```

> **Tip:** Use aliases systematically. When a network or a port changes, you only need to edit the alias — every rule that uses it is updated automatically.

## NAT {#nat}

### Port forwarding (DNAT)

Redirects incoming WAN traffic to an internal server.

In **Firewall > NAT > Port Forward**:

| Parameter            | Example                              |
| -------------------- | ------------------------------------ |
| **Interface**        | WAN                                  |
| **Protocol**         | TCP                                  |
| **Dest. Address**    | WAN address                          |
| **Dest. Port Range** | 8443                                 |
| **Redirect Target**  | 192.168.1.50                         |
| **Redirect Port**    | 443                                  |
| **Description**      | Forward HTTPS to internal web server |

```
Internet  ──>  WAN:8443  ── [NAT] ──>  192.168.1.50:443
                                       (web server)
```

> **Note:** pfSense automatically creates an associated firewall rule. Check that it is correct in **Firewall > Rules > WAN**.

### Outbound NAT

By default, pfSense does automatic NAT (masquerade) for all outbound traffic from the LAN to the WAN. Available modes:

| Mode          | Description                               |
| ------------- | ----------------------------------------- |
| **Automatic** | Automatic NAT for all internal interfaces |
| **Hybrid**    | Automatic + manual rules                  |
| **Manual**    | Full control, manual rules only           |
| **Disable**   | No outbound NAT (pure routing)            |

### 1:1 NAT

Maps a complete public IP to an internal IP. Useful when you have several public IPs.

```
203.0.113.10 (public)  <── 1:1 ──>  192.168.1.50 (internal)
```

## Floating rules {#floating}

Floating rules apply to **several interfaces** at once. They are evaluated **before** the per-interface rules.

Use cases:

- Block a network on all interfaces
- Apply global traffic shaping
- QoS rules

```
 Incoming packet
       │
       ▼
   Floating Rules   ──>  Evaluated first (if "quick" is enabled)
       │
       ▼
   Interface Rules  ──>  Evaluated next
```

> **Warning:** Floating rules with the **quick** option bypass the per-interface rules. Use them sparingly.

## Packet flow in pfSense {#packet-flow}

```
 Incoming packet (WAN/LAN/OPT)
              │
              ▼
     ┌──────────────────┐
     │  Floating Rules  │
     │    (if quick)    │
     └────────┬─────────┘
              │
              ▼
     ┌───────────────────┐
     │  Interface Rules  │
     │  (per interface)  │
     └────────┬──────────┘
              │
              ▼
     ┌──────────────────┐         ┌───────────────┐
     │     NAT Rules    │  ────>  │   Internal    │
     │  (port forward)  │         │  destination  │
     └────────┬─────────┘         └───────────────┘
              │
              ▼
     ┌──────────────────┐
     │     Routing      │
     │ (routing table)  │
     └────────┬─────────┘
              │
              ▼
     ┌──────────────────┐
     │   Outbound NAT   │
     │   (masquerade)   │
     └────────┬─────────┘
              │
              ▼
       Outgoing packet
```

## Best practices {#best-practices}

- **Document every rule** — add a clear, explicit description
- **Principle of least privilege** — only allow what is strictly necessary
- **Specific rules first** — order matters, the first match wins
- **Use aliases** — makes maintenance and readability easier
- **Enable logging on block rules** — helps with troubleshooting
- **Review regularly** — remove obsolete rules
- **Test after every change** — check connectivity from each network

## Troubleshooting {#diagnostics}

Built-in tools to check the firewall's behavior:

| Tool               | Menu                            | Usage                      |
| ------------------ | ------------------------------- | -------------------------- |
| **Firewall Logs**  | Status > System Logs > Firewall | See blocked/passed packets |
| **States**         | Diagnostics > States            | Active connections         |
| **pfTop**          | Diagnostics > pfTop             | Real-time traffic          |
| **Packet Capture** | Diagnostics > Packet Capture    | Packet capture (tcpdump)   |
| **Test Port**      | Diagnostics > Test Port         | Test TCP connectivity      |

```bash
# From the pfSense shell (option 8 in console)
# View active firewall states
pfctl -s state

# View firewall rules loaded
pfctl -sr

# View NAT rules
pfctl -sn

# Reset state table (use with caution)
pfctl -F state
```

## Going further {#next}

- [pfSense services](/en/help/pfsense/services) — DHCP and DNS behind the firewall
- [WireGuard VPN](/en/help/pfsense/vpn) — firewall rules for the VPN tunnel
- [Monitoring](/en/help/pfsense/monitoring) — monitoring and logs
- [Linux firewall](/en/help/hardening/firewall) — comparison with UFW and iptables
