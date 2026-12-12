---
title: Network diagnostics
description: Network troubleshooting methodology and practical tools — ping, traceroute, ss, ip, tcpdump, nmap, curl.
---

## Troubleshooting methodology {#methodology}

When facing a network problem, the most effective method is the **bottom-up** approach: you check each [layer of the OSI model](/en/help/networking/models) starting from the lowest one.

| Step | Layer       | Question to ask                                    | Checking tool             |
| ---- | ----------- | -------------------------------------------------- | ------------------------- |
| 1    | Physical    | Is the cable plugged in? Is Wi-Fi connected?       | `ip link`, switch LEDs    |
| 2    | Data link   | Does the interface have a MAC address?             | `ip link show`            |
| 3    | Network     | Do I have an IP address? Does the gateway respond? | `ip addr`, `ping gateway` |
| 4    | Transport   | Is the remote port open?                           | `ss`, `nmap`, `telnet`    |
| 5    | Application | Does the service respond correctly?                | `curl`, `dig`, `wget`     |

> **Key principle**: if `ping` to the gateway fails, there is no point looking for a DNS or HTTP problem. Fix the lower level first.

## ping {#ping}

`ping` sends **ICMP Echo Request** packets and waits for **Echo Replies**. It is the first tool to reach for when testing connectivity.

```bash
# Test connectivity to a host (4 packets)
ping -c 4 192.168.1.1

# Test with a domain name (also validates DNS)
ping -c 4 google.com

# Continuous ping (Ctrl+C to stop)
ping 192.168.1.1
```

```
PING 192.168.1.1 (192.168.1.1) 56(84) bytes of data.
64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=1.23 ms
64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=0.98 ms
64 bytes from 192.168.1.1: icmp_seq=3 ttl=64 time=1.05 ms

--- 192.168.1.1 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
rtt min/avg/max/mdev = 0.980/1.086/1.230/0.104 ms
```

| Information      | Meaning                                     |
| ---------------- | ------------------------------------------- |
| `ttl=64`         | Time To Live — number of hops left          |
| `time=1.23 ms`   | Round-trip latency (RTT, round-trip time)   |
| `0% packet loss` | No loss — reliable connection               |
| `icmp_seq`       | Sequence number to detect losses/reordering |

> **Warning**: Some servers and firewalls block ICMP. No reply to `ping` does not necessarily mean the host is offline.

## traceroute {#traceroute}

`traceroute` reveals the path taken by packets and identifies the intermediate routers. See the dedicated section in [Routing and NAT](/en/help/networking/routing).

```bash
# Trace the route to a destination
traceroute google.com

# Alternative without root privileges
tracepath google.com

# ICMP mode (similar to Windows tracert)
sudo traceroute -I google.com
```

Useful to identify at which point of the network a problem lies (local network, ISP, destination).

## ss / netstat {#ss}

`ss` (Socket Statistics) replaces `netstat` and displays network connections, listening ports and active sockets.

```bash
# Show all listening TCP ports
ss -tlnp

# Show all listening UDP ports
ss -ulnp

# Show all established connections
ss -tnp

# Show connections to a specific port
ss -tnp | grep :443

# Show socket summary statistics
ss -s
```

```
State    Recv-Q  Send-Q  Local Address:Port   Peer Address:Port   Process
LISTEN   0       128     0.0.0.0:22           0.0.0.0:*           users:(("sshd",pid=1234))
LISTEN   0       511     0.0.0.0:80           0.0.0.0:*           users:(("nginx",pid=5678))
ESTAB    0       0       192.168.1.10:52341   93.184.216.34:443   users:(("firefox",pid=9012))
```

| Flag | Meaning                               |
| ---- | ------------------------------------- |
| `-t` | TCP only                              |
| `-u` | UDP only                              |
| `-l` | Listening ports only (LISTEN)         |
| `-n` | Numeric addresses (no DNS resolution) |
| `-p` | Show the associated process           |
| `-s` | Statistics summary                    |

> `netstat` is still available on many systems (`net-tools` package), but `ss` is faster and more complete.

## ip addr / ip link {#ip}

The `ip` command is the standard tool for managing network interfaces on Linux.

```bash
# Show all interfaces with their IP addresses
ip addr show

# Show only interface status (up/down)
ip link show

# Show a specific interface
ip addr show dev eth0

# Bring an interface up
sudo ip link set eth0 up

# Bring an interface down
sudo ip link set eth0 down

# Show the routing table
ip route show

# Show ARP/neighbor cache
ip neigh show
```

```
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    link/ether aa:bb:cc:dd:ee:ff brd ff:ff:ff:ff:ff:ff
    inet 192.168.1.10/24 brd 192.168.1.255 scope global dynamic eth0
    inet6 fe80::a8bb:ccff:fedd:eeff/64 scope link
```

| Field          | Meaning                                         |
| -------------- | ----------------------------------------------- |
| `UP,LOWER_UP`  | Interface active, cable connected               |
| `mtu 1500`     | Maximum packet size (Maximum Transmission Unit) |
| `link/ether`   | MAC address                                     |
| `inet`         | IPv4 address with CIDR mask                     |
| `inet6`        | IPv6 address (link-local here)                  |
| `scope global` | Address usable outside the local link           |

## tcpdump {#tcpdump}

`tcpdump` captures network packets in real time. It is the basic tool for command-line traffic analysis.

```bash
# Capture all traffic on all interfaces
sudo tcpdump -i any

# Capture traffic on a specific interface
sudo tcpdump -i eth0

# Capture only TCP traffic on port 80
sudo tcpdump -i any tcp port 80 -n

# Capture DNS traffic
sudo tcpdump -i any port 53 -n

# Capture traffic to/from a specific host
sudo tcpdump -i any host 192.168.1.1 -n

# Save capture to a file (for Wireshark analysis)
sudo tcpdump -i any -w capture.pcap

# Limit to 100 packets
sudo tcpdump -i any -c 100 -n

# Show packet content in ASCII
sudo tcpdump -i any -A port 80
```

| Flag | Meaning                                       |
| ---- | --------------------------------------------- |
| `-i` | Interface to listen on (`any` = all)          |
| `-n` | No DNS resolution (faster)                    |
| `-c` | Number of packets to capture                  |
| `-w` | Write to a `.pcap` file                       |
| `-A` | Show the content in ASCII                     |
| `-X` | Show in hexadecimal and ASCII                 |
| `-v` | Verbose mode (`-vv`, `-vvv` for more details) |

## nmap {#nmap}

`nmap` is a port and host scanner. It is an essential tool in system administration and security.

```bash
# Scan common ports on a host
nmap 192.168.1.1

# Scan specific ports
nmap -p 22,80,443 192.168.1.1

# Scan a range of ports
nmap -p 1-1000 192.168.1.1

# Scan all hosts on a subnet
nmap 192.168.1.0/24

# Service/version detection
nmap -sV 192.168.1.1

# OS detection (requires root)
sudo nmap -O 192.168.1.1

# Fast scan (top 100 ports)
nmap -F 192.168.1.1

# Ping scan only (discover hosts, no port scan)
nmap -sn 192.168.1.0/24
```

> **Important**: only scan machines you are **authorized** to scan. Unauthorized port scanning is illegal in many jurisdictions.

## curl / wget {#curl-wget}

To test the Application layer ([HTTP/HTTPS](/en/help/networking/protocols)):

```bash
# Fetch HTTP headers only
curl -I https://example.com

# Full request with response body
curl https://example.com

# Verbose output (TLS handshake, headers, etc.)
curl -v https://example.com

# Test a specific HTTP method
curl -X POST -d '{"key":"value"}' -H "Content-Type: application/json" https://api.example.com

# Follow redirects
curl -L https://example.com

# Download a file with wget
wget https://example.com/file.tar.gz

# Download with curl
curl -O https://example.com/file.tar.gz
```

## Tools summary {#summary}

| Tool         | OSI layer               | Main purpose                                            | Common flags                  |
| ------------ | ----------------------- | ------------------------------------------------------- | ----------------------------- |
| `ping`       | 3 — Network             | Test connectivity                                       | `-c` (count), `-i` (interval) |
| `traceroute` | 3 — Network             | Trace the network path                                  | `-I` (ICMP), `-n` (no DNS)    |
| `ss`         | 4 — Transport           | List connections and ports                              | `-tlnp`, `-ulnp`, `-s`        |
| `ip addr`    | 2/3 — Data link/Network | Manage interfaces and addresses                         | `show`, `add`, `del`          |
| `ip route`   | 3 — Network             | Manage the [routing table](/en/help/networking/routing) | `show`, `add`, `del`          |
| `tcpdump`    | 2-7 — All               | Capture and analyze packets                             | `-i`, `-n`, `-w`, port/host   |
| `nmap`       | 3-4 — Network/Transport | Scan ports and services                                 | `-p`, `-sV`, `-sn`, `-F`      |
| `curl`       | 7 — Application         | Test HTTP requests                                      | `-I`, `-v`, `-X`, `-L`        |
| `dig`        | 7 — Application         | Query [DNS](/en/help/networking/dns)                    | `+short`, `+trace`, `-x`      |

## Going further {#next}

- [OSI and TCP/IP models](/en/help/networking/models) — understand the layers to diagnose better
- [DNS in depth](/en/help/networking/dns) — `dig`, `nslookup` and DNS troubleshooting
- [Routing and NAT](/en/help/networking/routing) — routing tables and `traceroute` in detail
