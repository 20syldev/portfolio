---
title: Scanning and enumeration
description: Port scanning with Nmap and Masscan, service enumeration, NSE scripts, web directory discovery with Gobuster and ffuf.
---

## Goal of scanning {#intro}

Scanning is the **second phase** of a pentest. After reconnaissance, you interact directly with the target to discover:

- **Open ports** (which services are reachable)
- Service **versions** (to look up known vulnerabilities)
- The **operating system**
- **Directories and files** exposed on a web server

> **Reminder**: Port scanning requires **written authorization**. Scanning a system without authorization is illegal (Article 323-1 of the French Penal Code).

## Nmap {#nmap}

**Nmap** (Network Mapper) is the reference scanning tool. It is preinstalled on Kali Linux and available on all platforms.

### Scan types

| Type        | Flag  | Description                                         | Privileges | Stealth |
| ----------- | ----- | --------------------------------------------------- | ---------- | ------- |
| TCP Connect | `-sT` | Full TCP connection (3-way handshake)               | None       | Low     |
| SYN Stealth | `-sS` | Sends SYN, analyzes the response, does not complete | Root       | Medium  |
| UDP         | `-sU` | UDP scan (slower, often filtered)                   | Root       | Medium  |
| Version     | `-sV` | Service version detection                           | None       | Low     |
| OS          | `-O`  | Operating system detection                          | Root       | Low     |
| ACK         | `-sA` | Determine whether a port is filtered by a firewall  | Root       | Medium  |
| NULL        | `-sN` | No TCP flag (bypasses some firewalls)               | Root       | High    |
| FIN         | `-sF` | FIN flag only                                       | Root       | High    |
| Xmas        | `-sX` | FIN, PSH, URG flags                                 | Root       | High    |

```
SYN Stealth Scan (-sS) — The most common
────────────────────────────────────────

Open port:                                    Closed port:
Client  ──────  SYN  ─────>  Server           Client  ───  SYN  ──>  Server
Client  <──  SYN / ACK  ───  Server           Client  <──  RST  ───  Server
Client  ──────  RST  ─────>  Server           (no service)
(connection not established)
```

### Common options

| Flag          | Description                                      | Example                       |
| ------------- | ------------------------------------------------ | ----------------------------- |
| `-p`          | Specific ports                                   | `-p 22,80,443` or `-p 1-1000` |
| `-p-`         | All 65535 ports                                  | `-p-`                         |
| `--top-ports` | The N most common ports                          | `--top-ports 1000`            |
| `-A`          | Aggressive (OS + version + scripts + traceroute) | `-A`                          |
| `-T`          | Speed (0=slow/stealthy, 5=fast)                  | `-T4`                         |
| `-oN`         | Text output                                      | `-oN scan.txt`                |
| `-oX`         | XML output                                       | `-oX scan.xml`                |
| `-oG`         | Grepable output                                  | `-oG scan.gnmap`              |
| `-v` / `-vv`  | Verbosity                                        | `-vv`                         |
| `--open`      | Show only open ports                             | `--open`                      |
| `-Pn`         | Skip ping (treat the host as up)                 | `-Pn`                         |

### Practical examples

```bash
# Quick scan of the top 1000 ports
nmap 192.168.1.10

# SYN stealth scan with version detection on all ports
sudo nmap -sS -sV -p- 192.168.1.10

# Aggressive scan with OS detection
sudo nmap -A -T4 192.168.1.10

# Scan a subnet for live hosts
nmap -sn 192.168.1.0/24

# Scan specific ports and save output
nmap -sV -p 22,80,443,8080 -oN results.txt 192.168.1.10

# UDP scan (slow but important — DNS, SNMP, TFTP)
sudo nmap -sU --top-ports 100 192.168.1.10
```

Example output:

```
PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 8.9p1 Ubuntu 3ubuntu0.4
80/tcp   open  http    Apache httpd 2.4.52 ((Ubuntu))
443/tcp  open  ssl     OpenSSL 3.0.2
3306/tcp open  mysql   MySQL 8.0.35
```

### NSE scripts {#nse}

The **Nmap Scripting Engine** (NSE) runs scripts to detect vulnerabilities, enumerate services or gather information.

```bash
# Run vulnerability detection scripts
nmap --script vuln 192.168.1.10

# Enumerate HTTP directories and files
nmap --script http-enum 192.168.1.10

# Check for SMB vulnerabilities (EternalBlue, etc.)
nmap --script smb-vuln* -p 445 192.168.1.10

# Brute force SSH login
nmap --script ssh-brute -p 22 192.168.1.10

# Get HTTP headers and title
nmap --script http-headers,http-title -p 80 192.168.1.10

# List all available scripts
ls /usr/share/nmap/scripts/

# Search for scripts by keyword
nmap --script-help "*smb*"
```

Useful script categories: `vuln`, `auth`, `brute`, `discovery`, `exploit`, `safe`.

## Masscan {#masscan}

**Masscan** is an extremely fast port scanner, capable of scanning the entire Internet in a few minutes. It trades accuracy for speed.

```bash
# Scan ports 80 and 443 on a subnet at 10000 packets/sec
masscan 192.168.1.0/24 -p 80,443 --rate=10000

# Scan top ports
masscan 192.168.1.0/24 --top-ports 100

# Save output in Nmap-compatible format
masscan 192.168.1.0/24 -p 1-65535 --rate=1000 -oG masscan.gnmap
```

> **Common workflow**: use Masscan for a quick first scan, then Nmap for a detailed scan on the discovered ports.

## Service enumeration {#enumeration}

### Banner grabbing {#banner}

Retrieve service banners to identify versions:

```bash
# Grab banner with netcat
nc -nv 192.168.1.10 80
# Then type: HEAD / HTTP/1.1

# Grab banner with telnet
telnet 192.168.1.10 25

# Grab SSH banner
nc -nv 192.168.1.10 22
# SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.4
```

### SMB enumeration {#smb}

SMB (Server Message Block) is often a rich source of information on Windows systems:

```bash
# Enumerate SMB shares, users, groups
enum4linux -a 192.168.1.10

# List SMB shares
smbclient -L //192.168.1.10 -N

# Connect to a share
smbclient //192.168.1.10/share -N

# Enumerate with crackmapexec
crackmapexec smb 192.168.1.10 --shares
```

### SNMP enumeration {#snmp}

```bash
# Enumerate SNMP with default community string
snmpwalk -v2c -c public 192.168.1.10

# Brute force community strings
onesixtyone -c /usr/share/wordlists/community.txt 192.168.1.10
```

## Web directory discovery {#directories}

### Gobuster {#gobuster}

**Gobuster** brute-forces a web server's directories and files from a wordlist.

```bash
# Directory brute force
gobuster dir -u http://192.168.1.10 -w /usr/share/wordlists/dirb/common.txt

# With file extensions
gobuster dir -u http://192.168.1.10 -w /usr/share/wordlists/dirb/common.txt -x php,html,txt

# With more threads and status code filter
gobuster dir -u http://192.168.1.10 -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt -t 50 -b 404

# Subdomain enumeration (vhost mode)
gobuster vhost -u http://example.com -w /usr/share/seclists/Discovery/DNS/subdomains-top1million-5000.txt
```

### ffuf {#ffuf}

**ffuf** (Fuzz Faster U Fool) is a fast, flexible alternative:

```bash
# Directory fuzzing
ffuf -u http://192.168.1.10/FUZZ -w /usr/share/wordlists/dirb/common.txt

# File extension fuzzing
ffuf -u http://192.168.1.10/FUZZ -w /usr/share/wordlists/dirb/common.txt -e .php,.html,.txt

# Filter by response size (remove noise)
ffuf -u http://192.168.1.10/FUZZ -w /usr/share/wordlists/dirb/common.txt -fs 0

# Parameter fuzzing
ffuf -u http://192.168.1.10/page?FUZZ=test -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt
```

## Practice: scanning a target {#practice}

Step-by-step scanning methodology (against an authorized target):

```bash
# 1. Discover live hosts on the network
nmap -sn 192.168.1.0/24

# 2. Quick scan of common ports on a target
nmap --top-ports 1000 192.168.1.10

# 3. Full port scan with version detection
sudo nmap -sS -sV -p- -T4 192.168.1.10 -oN full_scan.txt

# 4. Run vulnerability scripts on discovered services
nmap --script vuln -p 22,80,443,3306 192.168.1.10

# 5. Enumerate web directories
gobuster dir -u http://192.168.1.10 -w /usr/share/wordlists/dirb/common.txt -x php,html

# 6. Grab banners for manual analysis
nc -nv 192.168.1.10 80
```

## Going further {#next}

- [Reconnaissance](/en/help/hacking/reconnaissance) — the previous phase: information gathering
- [Web vulnerabilities](/en/help/hacking/web) — exploit discovered web services
- [Toolbox](/en/help/hacking/tools) — all the scanning tools in detail
