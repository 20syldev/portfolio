---
title: Installing pfSense
description: Install pfSense on bare metal or a virtual machine, run the initial console configuration and reach the WebGUI for the first time.
---

## Hardware requirements {#hardware}

pfSense runs on modest hardware, but the requirements depend on the target network throughput.

| Usage                         | CPU           | RAM    | Storage | Network interfaces |
| ----------------------------- | ------------- | ------ | ------- | ------------------ |
| Homelab / test                | 1 64-bit core | 1 GB   | 8 GB    | 2 (WAN + LAN)      |
| Home use (1 Gbps)             | 2 cores       | 2 GB   | 16 GB   | 2+                 |
| Small business with VPN + IDS | 4 cores       | 4-8 GB | 32 GB   | 3+                 |

> **Important:** pfSense requires an **amd64** (64-bit) architecture. ARM processors are not supported. Prefer Intel network cards (igb/em) for optimal compatibility with FreeBSD.

### Bare metal vs virtual machine

| Approach       | Advantages                                  | Drawbacks                                    |
| -------------- | ------------------------------------------- | -------------------------------------------- |
| **Bare metal** | Maximum performance, direct hardware access | Dedicated hardware required                  |
| **VM**         | Flexible, snapshots, easy to test           | Virtualization overhead, network passthrough |

For virtualization, the compatible hypervisors are **Proxmox**, **VMware ESXi**, **VirtualBox** and **Hyper-V**. Make sure to assign at least 2 virtual network interfaces to the VM.

## Download {#download}

The ISO image is available on the official Netgate website. Choose the suitable format:

| Format                 | Usage                                          |
| ---------------------- | ---------------------------------------------- |
| **ISO (DVD)**          | Standard installation, bare metal or VM        |
| **USB Memstick (img)** | Installation from a bootable USB drive         |
| **Serial**             | Hardware without a screen (headless appliance) |

```bash
# Verify checksum after download
sha256sum pfSense-CE-2.7.2-RELEASE-amd64.iso.gz
```

## Step-by-step installation {#install}

### 1. Booting from the installation media

Boot from the ISO or the USB drive. The pfSense boot screen appears:

```
╔══════════════════════════════════════════╗
║           pfSense Boot Menu              ║
║                                          ║
║  1. Boot Multi User [Enter]              ║
║  2. Boot Single User                     ║
║  3. Escape to loader prompt              ║
║  4. Reboot                               ║
╚══════════════════════════════════════════╝
```

Press **Enter** or wait for the timeout to boot in multi-user mode.

### 2. Launching the installer

Accept the license, then select **Install pfSense**.

```
┌──────────────────────────────────────────┐
│  Welcome to pfSense!                     │
│                                          │
│  [Install]     Install pfSense           │
│  [Rescue]      Rescue Shell              │
│  [Recover]     Recover config.xml        │
└──────────────────────────────────────────┘
```

### 3. Partitioning

In most cases, choose automatic partitioning:

| Option         | Description                                              |
| -------------- | -------------------------------------------------------- |
| **Auto (ZFS)** | Recommended — modern file system, snapshots, compression |
| **Auto (UFS)** | Simpler, fewer features                                  |
| **Manual**     | For advanced configurations                              |

> **Tip:** ZFS is recommended for its reliability and snapshot capabilities. If storage is very limited (< 8 GB), UFS uses less space.

### 4. Finishing up

The installer copies the files, then offers to reboot. Remove the installation media before the reboot.

## Initial configuration via the console {#console}

On first boot, pfSense detects the network interfaces and offers to assign them.

```
Valid interfaces are:

igb0    00:1a:2b:3c:4d:5e  (up)   Intel I210
igb1    00:1a:2b:3c:4d:5f  (up)   Intel I210

Do VLANs need to be set up first?
If VLANs will not be used, or only for optional interfaces,
should be not.

Enter the WAN interface name or 'a' for auto-detection: igb0
Enter the LAN interface name or 'a' for auto-detection: igb1
```

### Console menu

After the assignment, the console menu appears:

```
pfSense - Netgate Device ID: abc123

WAN (wan)   -> igb0  -> v4: 192.168.0.50/24
LAN (lan)   -> igb1  -> v4: 192.168.1.1/24

 0) Logout (SSH only)            7) Ping host
 1) Assign Interfaces            8) Shell
 2) Set interface(s) IP address  9) pfTop
 3) Reset webConfigurator pwd   10) Filter Logs
 4) Reset to factory defaults   11) Restart webConfigurator
 5) Reboot system               12) PHP shell + tools
 6) Halt system                 13) Update from console
```

The essential options:

| Option | Usage                                   |
| ------ | --------------------------------------- |
| **1**  | Reassign the interfaces (WAN, LAN, OPT) |
| **2**  | Set an interface's IP address manually  |
| **3**  | Reset the WebGUI password               |
| **8**  | Access the FreeBSD shell                |

### Configuring the LAN IP (if needed)

If the default LAN network (192.168.1.1/24) does not suit you:

```
Enter an option: 2

Available interfaces:
1 - WAN (igb0)
2 - LAN (igb1)

Enter the number of the interface: 2

Enter the new LAN IPv4 address: 192.168.10.1
Enter the new LAN IPv4 subnet bit count (1 to 31): 24

Do you want to enable the DHCP server on LAN? (y/n) y
Enter the start address of the IPv4 client address range: 192.168.10.100
Enter the end address of the IPv4 client address range: 192.168.10.200
```

## First WebGUI access {#webgui}

From a machine connected to the LAN network, open a browser and go to:

```
https://192.168.1.1
```

> **Note:** The SSL certificate is self-signed, so the browser will display a warning. This is normal for the first connection.

### Default credentials

| Field        | Value     |
| ------------ | --------- |
| **Username** | `admin`   |
| **Password** | `pfsense` |

> **Warning:** Change the default password immediately after the first login. It is the first security measure to apply.

## Setup wizard {#wizard}

At first login, the setup wizard starts automatically. It walks you through the essential steps:

### Step 1 — General information

- **Hostname**: name of the machine (e.g. `firewall`)
- **Domain**: local domain (e.g. `home.lan`)
- **DNS Servers**: upstream DNS servers (e.g. `1.1.1.1`, `9.9.9.9`)

### Step 2 — Time zone

Select the time zone and the NTP server.

### Step 3 — WAN configuration

| Parameter         | Typical value                           |
| ----------------- | --------------------------------------- |
| **Type**          | DHCP (most ISPs)                        |
| **Block RFC1918** | Enabled (blocks private IPs on the WAN) |
| **Block bogon**   | Enabled (blocks non-routable IPs)       |

### Step 4 — LAN configuration

Confirm or change the IP address of the LAN network.

### Step 5 — Admin password

Set a strong password to replace the default one.

### Step 6 — Apply

The wizard applies the configuration and restarts the services.

## After the installation {#post-install}

Post-installation checklist:

- [ ] &nbsp; Admin password changed
- [ ] &nbsp; DNS configured (System > General Setup)
- [ ] &nbsp; Correct time zone
- [ ] &nbsp; Updated to the latest version (System > Update)
- [ ] &nbsp; Check WAN connectivity (Diagnostics > Ping)
- [ ] &nbsp; Configure the [firewall rules](/en/help/pfsense/firewall)
- [ ] &nbsp; Schedule [backups](/en/help/pfsense/advanced#backup)

## Going further {#next}

- [Network interfaces](/en/help/pfsense/interfaces) — configure WAN, LAN, VLANs and bridges
- [pfSense firewall](/en/help/pfsense/firewall) — create filtering rules
- [pfSense services](/en/help/pfsense/services) — DHCP, DNS, NTP
