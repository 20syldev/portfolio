---
title: VPN and tunneling
description: VPN protocols (WireGuard, OpenVPN, IPsec), use cases, practical configuration and comparison.
---

## What is a VPN? {#intro}

A VPN (Virtual Private Network) creates an encrypted tunnel between two points across an untrusted network. The main use cases: secure remote access, site-to-site connectivity, privacy.

```
┌────────────┐                                        ┌────────────┐
│   Client   │  ═════════ Encrypted tunnel ═════════  │    VPN     │
│            │  ───────────────────────────────────>  │   Server   │
│  10.0.0.2  │         Internet (untrusted)           │  10.0.0.1  │
└────────────┘                                        └──────┬─────┘
                                                             │
                                                      ┌──────┴─────┐
                                                      │  Private   │
                                                      │  network   │
                                                      │  10.0.0.0  │
                                                      └────────────┘
```

Not to be confused with an SSH tunnel: a VPN operates at the network level, an SSH tunnel at the application level. See [SSH tunnels](/en/help/ssh/usage#tunnels) for the comparison.

## Protocol comparison {#protocols}

| Criterion     | WireGuard             | OpenVPN                | IPsec/IKEv2        |
| ------------- | --------------------- | ---------------------- | ------------------ |
| Year          | 2018                  | 2001                   | 1995 (IKEv2: 2005) |
| Lines of code | ~4,000                | ~100,000               | ~400,000           |
| Performance   | Excellent             | Good                   | Good               |
| Encryption    | ChaCha20, Curve25519  | OpenSSL (configurable) | Configurable       |
| Port          | UDP 51820             | UDP 1194 / TCP 443     | UDP 500, 4500      |
| Configuration | Simple                | Complex                | Complex            |
| Audit         | Easy (small codebase) | Difficult              | Difficult          |
| Mobile        | Excellent             | Fair                   | Native iOS/Android |
| Stealth       | Low (UDP only)        | Good (TCP 443 = HTTPS) | Medium             |

## WireGuard {#wireguard}

Modern, simple, fast — recommended for most uses.

```bash
# Install
sudo apt install wireguard

# Generate key pair
wg genkey | tee private.key | wg pubkey > public.key
```

```ini
# /etc/wireguard/wg0.conf — Server configuration
[Interface]
PrivateKey = <server_private_key>
Address = 10.0.0.1/24
ListenPort = 51820

# Enable IP forwarding and NAT
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE

[Peer]
PublicKey = <client_public_key>
AllowedIPs = 10.0.0.2/32
```

```bash
# Start the tunnel
sudo wg-quick up wg0

# Check status
sudo wg show

# Enable at boot
sudo systemctl enable wg-quick@wg0
```

The client configuration is similar, with the server as `[Peer]` and `Endpoint = server_ip:51820`.

## OpenVPN {#openvpn}

More mature, supports TCP (which allows bypassing firewalls through port 443). Uses a full PKI: CA certificate, server certificate, client certificates.

```bash
# Install
sudo apt install openvpn easy-rsa

# Quick overview of steps:
# 1. Initialize PKI and generate CA
# 2. Generate server certificate
# 3. Generate client certificate
# 4. Configure server (server.conf)
# 5. Distribute client .ovpn profile
```

Recommended for enterprise environments and networks restricted by a firewall.

## Split tunnel vs full tunnel {#split-tunnel}

| Mode         | Description                                              | Usage                          |
| ------------ | -------------------------------------------------------- | ------------------------------ |
| Full tunnel  | All traffic goes through the VPN                         | Maximum security, privacy      |
| Split tunnel | Only traffic to the private network goes through the VPN | Performance, bandwidth savings |

```ini
# WireGuard — full tunnel (route everything through VPN)
AllowedIPs = 0.0.0.0/0, ::/0

# WireGuard — split tunnel (only private network)
AllowedIPs = 10.0.0.0/24, 192.168.1.0/24
```

## Going further {#next}

- [Routing and NAT](/en/help/networking/routing) — understand routing tables
- [Linux firewall](/en/help/hardening/firewall) — configure UFW with a VPN
- [SSH tunnels](/en/help/ssh/usage) — application-level alternative to a VPN
- [WireGuard VPN on pfSense](/en/help/pfsense/vpn) — configure WireGuard on a pfSense firewall
