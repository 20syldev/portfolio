---
title: WireGuard VPN on pfSense
description: Complete setup of a WireGuard tunnel on pfSense, server and client side, firewall rules and troubleshooting.
---

## Overview {#overview}

WireGuard lets you create an encrypted VPN tunnel between a remote PC and pfSense, giving access to the local network from anywhere.

```
 ┌──────────────┐                                      ┌──────────────────┐
 │  Remote PC   │                                      │     pfSense      │
 │              │  ════════ WireGuard tunnel ════════  │                  │
 │  wg0:        │          Internet (UDP 51820)        │  tun_wg0:        │
 │  10.10.10.2  │  ─────────────────────────────────>  │  10.10.10.1      │
 └──────────────┘                                      └────────┬─────────┘
                                                                │
                                                            LAN (igb1)
                                                          192.168.1.1/24
                                                                │
                                                       ┌────────┴─────────┐
                                                       │   Local network  │
                                                       │  192.168.1.0/24  │
                                                       │   NAS, servers   │
                                                       └──────────────────┘
```

The remote PC gets an IP in the VPN network (10.10.10.0/24) and can reach the local network (192.168.1.0/24) through the tunnel.

## Prerequisites {#prerequisites}

- pfSense 2.5.0+ (WireGuard available via package) or pfSense Plus 23.01+
- A public IP or a DDNS on the pfSense WAN interface
- UDP port 51820 reachable from the Internet (or another port of your choice)

## Installing the package {#install}

In **System > Package Manager > Available Packages**:

1. Search for **WireGuard**
2. Click **Install**
3. Confirm the installation

After the installation, the **VPN > WireGuard** menu appears.

## pfSense (server) configuration {#server}

### Step 1 — Create a tunnel

In **VPN > WireGuard > Tunnels**, click **+ Add Tunnel**:

| Parameter          | Value                                     |
| ------------------ | ----------------------------------------- |
| **Enable**         | ✓                                         |
| **Description**    | WireGuard VPN                             |
| **Listen Port**    | 51820                                     |
| **Interface Keys** | Click **Generate** to create the key pair |

> **Important:** Note the tunnel's **public key** — it will be needed for the client configuration.

```
Tunnel Settings:
  ├── Description  : WireGuard VPN
  ├── Listen Port  : 51820
  ├── Private Key  : [auto-generated, never share]
  └── Public Key   : <SERVER_PUBLIC_KEY>  ← copy it for the client
```

Save the tunnel.

### Step 2 — Add a peer (the remote PC)

First, generate the keys on the client side (see the [client section](#client)). Then in **VPN > WireGuard > Peers**, click **+ Add Peer**:

| Parameter          | Value                                           |
| ------------------ | ----------------------------------------------- |
| **Enable**         | ✓                                               |
| **Tunnel**         | tun_wg0 (the tunnel created in step 1)          |
| **Description**    | Remote PC                                       |
| **Public Key**     | `<CLIENT_PUBLIC_KEY>` (the client's public key) |
| **Allowed IPs**    | 10.10.10.2/32                                   |
| **Pre-shared Key** | (optional, extra layer of security)             |
| **Keep Alive**     | 25 (seconds, useful behind a NAT)               |

> **AllowedIPs on the server side:** Specifies which IP the peer is allowed to use. `10.10.10.2/32` means this client only uses that IP in the tunnel.

### Step 3 — Assign the WireGuard interface

In **Interfaces > Assignments**:

1. In the drop-down list, select **tun_wg0**
2. Click **+ Add**
3. Click the name of the new interface (OPTx)
4. Configure:

| Parameter              | Value           |
| ---------------------- | --------------- |
| **Enable**             | ✓               |
| **Description**        | WIREGUARD       |
| **IPv4 Configuration** | Static IPv4     |
| **IPv4 Address**       | 10.10.10.1 / 24 |

> **Why assign the interface?** It lets you create specific firewall rules for the WireGuard traffic and use the interface in NAT rules.

### Step 4 — Firewall rules

Two sets of rules are needed:

**1. Allow WireGuard on the WAN** (Firewall > Rules > WAN):

```
Action      : Pass
Interface   : WAN
Protocol    : UDP
Source      : Any
Destination : WAN address
Dest. Port  : 51820
Description : Allow WireGuard VPN
```

**2. Allow traffic from the tunnel** (Firewall > Rules > WIREGUARD):

```
# Allow tunnel traffic to reach LAN
Action      : Pass
Interface   : WIREGUARD
Protocol    : Any
Source      : WIREGUARD net
Destination : LAN net
Description : Allow WireGuard to LAN

# Allow tunnel traffic to reach Internet (optional, full tunnel mode)
Action      : Pass
Interface   : WIREGUARD
Protocol    : Any
Source      : WIREGUARD net
Destination : Any
Description : Allow WireGuard to Internet
```

### Step 5 — Outbound NAT (if full tunnel)

If the remote PC must access the Internet through pfSense (full tunnel), check the outbound NAT in **Firewall > NAT > Outbound**:

- In **Automatic** mode: nothing to do, pfSense handles it automatically
- In **Hybrid/Manual** mode: add a rule for the 10.10.10.0/24 network to the WAN

## Client (remote PC) configuration {#client}

### Generating the keys

```bash
# Install WireGuard
sudo apt install wireguard

# Generate key pair
wg genkey | tee private.key | wg pubkey > public.key

# Display public key (to configure as peer on pfSense)
cat public.key

# Optional: generate pre-shared key
wg genpsk > preshared.key
```

### Configuration file

```ini
# /etc/wireguard/wg0.conf — Client configuration
[Interface]
PrivateKey = <CLIENT_PRIVATE_KEY>
Address = 10.10.10.2/24
DNS = 10.10.10.1

[Peer]
PublicKey = <SERVER_PUBLIC_KEY>
PresharedKey = <PRESHARED_KEY>
Endpoint = <PFSENSE_WAN_IP>:51820
AllowedIPs = 192.168.1.0/24, 10.10.10.0/24
PersistentKeepalive = 25
```

| Parameter               | Description                               |
| ----------------------- | ----------------------------------------- |
| **PrivateKey**          | The client's private key (never share it) |
| **Address**             | The client's IP in the VPN tunnel         |
| **DNS**                 | DNS server to use through the tunnel      |
| **PublicKey**           | The pfSense server's public key           |
| **PresharedKey**        | Pre-shared key (optional)                 |
| **Endpoint**            | Public IP (or DDNS) of pfSense + port     |
| **AllowedIPs**          | Networks reachable through the tunnel     |
| **PersistentKeepalive** | Keepalive interval in seconds             |

### Split tunnel vs full tunnel

```ini
# Split tunnel — only private networks through VPN
AllowedIPs = 192.168.1.0/24, 10.10.10.0/24

# Full tunnel — all traffic through VPN
AllowedIPs = 0.0.0.0/0, ::/0
```

| Mode      | Client-side AllowedIPs | Usage                           |
| --------- | ---------------------- | ------------------------------- |
| **Split** | Private networks only  | LAN access, direct Internet     |
| **Full**  | `0.0.0.0/0, ::/0`      | Everything goes through pfSense |

> **Tip:** Split tunnel is recommended for daily use — it preserves bandwidth and latency for Internet traffic while securing access to the local network.

### Connecting

```bash
# Start the tunnel
sudo wg-quick up wg0

# Check tunnel status
sudo wg show

# Verify connectivity to pfSense LAN
ping 192.168.1.1

# Verify connectivity to a device on the LAN
ping 192.168.1.50

# Stop the tunnel
sudo wg-quick down wg0

# Enable at boot
sudo systemctl enable wg-quick@wg0
```

### Windows / macOS / mobile client

WireGuard has native apps for every platform. The configuration is identical — import the `.conf` file or scan a QR code.

```bash
# Generate QR code from config (useful for mobile)
sudo apt install qrencode
qrencode -t ansiutf8 < /etc/wireguard/wg0.conf
```

## Adding more peers {#multi-peers}

For each new client, repeat the process:

1. Generate a key pair on the client
2. Add a peer on pfSense with a unique IP (10.10.10.3/32, 10.10.10.4/32, etc.)
3. Create the client configuration file with the right keys

| Peer       | Tunnel IP     | Description       |
| ---------- | ------------- | ----------------- |
| Remote PC  | 10.10.10.2/32 | Main laptop       |
| Phone      | 10.10.10.3/32 | Mobile            |
| Desktop PC | 10.10.10.4/32 | Secondary desktop |

## OpenVPN on pfSense {#openvpn}

pfSense also includes OpenVPN natively (no additional package). OpenVPN is better suited in some cases:

| Situation                                 | Recommendation    |
| ----------------------------------------- | ----------------- |
| General use, performance                  | WireGuard         |
| Restrictive network (firewall blocks UDP) | OpenVPN (TCP 443) |
| Need for certificate authentication       | OpenVPN           |
| Maximum compatibility                     | OpenVPN           |
| Simple configuration                      | WireGuard         |

For more details on VPN protocols, see [VPN and tunneling](/en/help/networking/vpn).

## Troubleshooting {#troubleshooting}

### The tunnel does not come up

| Check                     | Command / Action                        |
| ------------------------- | --------------------------------------- |
| Port open on the WAN?     | Firewall > Rules > WAN (UDP 51820)      |
| WireGuard service active? | VPN > WireGuard > Status                |
| Keys correct?             | Check that the public key matches       |
| Endpoint reachable?       | `ping <PFSENSE_WAN_IP>` from the client |
| NAT/DDNS correct?         | Check the public IP in the Endpoint     |

### The tunnel is up but there is no traffic

| Check                             | Command / Action                |
| --------------------------------- | ------------------------------- |
| WIREGUARD firewall rules?         | Firewall > Rules > WIREGUARD    |
| AllowedIPs correct on the client? | Check the networks in the .conf |
| AllowedIPs correct on pfSense?    | VPN > WireGuard > Peers         |
| Interface assigned and enabled?   | Interfaces > Assignments        |
| Routing correct?                  | Diagnostics > Routes            |

### Useful commands

```bash
# On the client
# Show tunnel status and last handshake
sudo wg show

# Test connectivity to the VPN gateway
ping 10.10.10.1

# Trace route through the tunnel
traceroute -n 192.168.1.1

# On pfSense shell (option 8)
# Check WireGuard interface
ifconfig tun_wg0

# View WireGuard status
wg show

# Check routing table
netstat -rn
```

### Handshake succeeded but no traffic

If `wg show` shows a recent handshake but traffic does not flow:

1. Check the firewall rules on the WIREGUARD interface
2. Check that the interface is properly assigned in pfSense
3. Check the `AllowedIPs` on both sides
4. Test with `Diagnostics > Packet Capture` on the tun_wg0 interface

## Going further {#next}

- [pfSense firewall](/en/help/pfsense/firewall) — fine-tune the rules for the VPN tunnel
- [Monitoring](/en/help/pfsense/monitoring) — monitor VPN traffic
- [VPN and tunneling](/en/help/networking/vpn) — VPN protocols in detail (WireGuard, OpenVPN, IPsec)
- [Advanced configuration](/en/help/pfsense/advanced) — multi-WAN and high availability with VPN
