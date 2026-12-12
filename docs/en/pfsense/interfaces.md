---
title: Network interfaces
description: Configure pfSense interfaces (WAN, LAN, OPT), VLANs, bridges and multi-interface topologies.
---

## Interface types {#types}

pfSense assigns a role to each physical or virtual network interface.

| Interface     | Role                                                  | Example       |
| ------------- | ----------------------------------------------------- | ------------- |
| **WAN**       | Connection to the Internet (public IP or ISP DHCP)    | igb0          |
| **LAN**       | Main local network                                    | igb1          |
| **OPTx**      | Optional interfaces (DMZ, Wi-Fi, IoT, lab)            | igb2, igb3... |
| **VLAN**      | Virtual interface on an 802.1Q trunk                  | igb1.10       |
| **Bridge**    | Bridge between two interfaces (same broadcast domain) | bridge0       |
| **WireGuard** | WireGuard VPN tunnel interface                        | tun_wg0       |
| **OpenVPN**   | OpenVPN tunnel interface                              | ovpns1        |
| **Loopback**  | Local virtual interface                               | lo0           |

## Assigning interfaces {#assign}

Interfaces are configured in **Interfaces > Assignments**.

```
┌────────────────────────────────────────────────────┐
│  Interface Assignments                             │
│                                                    │
│  Interface  │  Network port                        │
│  ───────────┼────────────────────────────────────  │
│  WAN        │  igb0 (00:1a:2b:3c:4d:5e)            │
│  LAN        │  igb1 (00:1a:2b:3c:4d:5f)            │
│  OPT1       │  igb2 (00:1a:2b:3c:4d:60)  [+ Add]   │
│                                                    │
│  Available network ports: igb3                     │
└────────────────────────────────────────────────────┘
```

To add an interface:

1. Select the available network port in the drop-down menu
2. Click **+ Add**
3. The interface appears as **OPTx** — it is disabled by default
4. Click the interface name to configure and enable it

## Configuring an interface {#config}

Each interface has the following settings:

| Parameter                  | Description                                         |
| -------------------------- | --------------------------------------------------- |
| **Enable**                 | Enables the interface (disabled by default for OPT) |
| **Description**            | Custom name (e.g. DMZ, WIFI, LAB)                   |
| **IPv4 Configuration**     | Static, DHCP, PPPoE, or None                        |
| **IPv4 Address**           | IP address and mask (e.g. 10.0.0.1/24)              |
| **IPv4 Gateway**           | Gateway (usually only for WAN)                      |
| **Block private networks** | Blocks RFC1918 on this interface (WAN only)         |
| **Block bogon networks**   | Blocks non-routable IPs (WAN only)                  |

### Example: configuring a DMZ

```
Interface: OPT1
  ├── Enable         : ✓
  ├── Description    : DMZ
  ├── IPv4 Type      : Static IPv4
  ├── IPv4 Address   : 10.0.0.1 / 24
  └── IPv4 Gateway   : None
```

After the configuration, you need to create [firewall rules](/en/help/pfsense/firewall) to allow traffic to and from this interface.

## Multi-interface topology {#multi}

```
               Internet
                  │
              WAN (igb0)
             203.0.113.1
                  │
     ┌────────────┴────────────┐
     │         pfSense         │
     └──┬─────────┬─────────┬──┘
        │         │         │
    LAN (igb1)    │     OPT1 (igb2)
   192.168.1.1    │      10.0.0.1
        │         │         │
  ┌─────┴─────┐   │   ┌─────┴─────┐
  │           │   │   │    DMZ    │
  │ Computers │   │   │    Web    │
  │           │   │   │  server   │
  └───────────┘   │   └───────────┘
                  │
             OPT2 (igb3)
             172.16.0.1
                  │
           ┌──────┴──────┐
           │    IoT      │
           │   Cameras   │
           │ Smart home  │
           └─────────────┘
```

Each interface is an isolated network. Traffic between interfaces is controlled by the firewall rules — by default, only traffic from the LAN is allowed.

## VLANs {#vlans}

VLANs let you segment a network over a single physical interface using the 802.1Q standard.

### Creating a VLAN

In **Interfaces > Assignments > VLANs**:

| Parameter       | Example                         |
| --------------- | ------------------------------- |
| **Parent**      | igb1 (physical trunk interface) |
| **VLAN Tag**    | 10                              |
| **Priority**    | 0 (default)                     |
| **Description** | VLAN Management                 |

### Example of VLAN segmentation

| VLAN | Tag | Network         | Usage          |
| ---- | --- | --------------- | -------------- |
| LAN  | -   | 192.168.1.0/24  | Admin machines |
| 10   | 10  | 192.168.10.0/24 | Servers        |
| 20   | 20  | 192.168.20.0/24 | Guest Wi-Fi    |
| 30   | 30  | 192.168.30.0/24 | IoT            |

```
          pfSense
             │
        igb1 (trunk)
      ┌──────┼──────┐
      │      │      │
   VLAN 10   │   VLAN 30
  Servers    │     IoT
             │
          VLAN 20
           Wi-Fi
```

### Configuring the switch

The switch connected to the trunk interface must support 802.1Q and be configured with:

- The port to pfSense in **trunk** (tagged) mode with the allowed VLANs
- The ports to the devices in **access** (untagged) mode on the appropriate VLAN

## Bridges {#bridges}

A bridge links two interfaces in the same broadcast domain, like a virtual switch.

### Creating a bridge

In **Interfaces > Assignments > Bridges**:

1. Select the member interfaces (e.g. LAN + OPT1)
2. The bridge inherits the firewall rules of the member interface that carries the IP

> **Warning:** Bridging is rarely necessary. In most cases, routing between interfaces with firewall rules is preferable. A bridge is useful for specific cases such as a transparent firewall.

## Best practices {#best-practices}

- **Name the interfaces** — replace OPT1/OPT2 with explicit names (DMZ, WIFI, IOT)
- **One network per interface** — avoid bridging unless there is a specific need
- **Use VLANs** when the number of physical interfaces is limited
- **Block RFC1918 on the WAN** — prevents private address spoofing
- **Document the topology** — diagram the interfaces, VLANs and subnets

## Going further {#next}

- [pfSense firewall](/en/help/pfsense/firewall) — filtering rules between interfaces
- [pfSense services](/en/help/pfsense/services) — DHCP and DNS per interface
- [IP addressing](/en/help/networking/addressing) — understand subnets and CIDR
- [WireGuard VPN](/en/help/pfsense/vpn) — add a VPN tunnel interface
