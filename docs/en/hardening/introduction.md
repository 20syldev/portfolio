---
title: Introduction to hardening
description: Linux system hardening fundamentals, attack surface, defense in depth and the principle of least privilege.
---

## What is hardening? {#intro}

**Hardening** means reducing a system's attack surface by removing everything that is not strictly necessary for it to work. The goal is simple: the fewer services, ports and permissions a system exposes, the fewer entry points it offers an attacker.

A freshly installed Linux server is rarely secure by default. It ships with unnecessary services, permissive configurations and accounts with excessive privileges. Hardening fixes that.

### The attack surface {#attack-surface}

The attack surface is the set of all the points through which an attacker can interact with your system:

```
                                          Attack surface
                                                  │
       ┌──────────────────┬───────────────────────┼───────────────────────┬──────────────────┐
       │                  │                       │                       │                  │
     Open              Running                 Users                  Installed           Exposed
     ports             services            and permissions             software            files
       │                  │                       │                       │                  │
  22, 80, 443,       Apache, cron,         root enabled, sudo      gcc, wget, curl,    passwd, shadow
  3306, 8080...    cups, postfix...     too permissive, SUID       netcat, nmap...   SSH keys, history
                                          mismanaged, umask 000...
```

Each item is a potential attack vector. Hardening means shrinking every branch of this tree to the bare minimum.

## Why harden a system? {#why}

| Risk                        | Consequence without hardening                                    |
| --------------------------- | ---------------------------------------------------------------- |
| Unnecessary service exposed | Remotely exploitable vulnerability (RCE)                         |
| SSH passwords allowed       | Brute-force attack on port 22                                    |
| Root accessible over SSH    | Full compromise in a single step                                 |
| No firewall                 | All ports open, internal services reachable                      |
| Software not updated        | Exploitation of known, documented CVEs                           |
| Overly broad permissions    | Privilege escalation via a SUID file or a misconfigured cron job |

## Defense in depth {#defense-in-depth}

Hardening never relies on a single measure. The principle of **defense in depth** consists of stacking several independent layers of security:

```
┌─────────────────────────────────────────────────┐
│             Firewall (UFW/iptables)             <───  Network layer
│   ┌─────────────────────────────────────────┐   │
│   │       Hardened SSH (keys, Fail2Ban)     <───────  Access layer
│   │   ┌─────────────────────────────────┐   │   │
│   │   │   Permissions and users         <───────────  System layer
│   │   │   ┌─────────────────────────┐   │   │   │
│   │   │   │    AppArmor / SELinux   <───────────────  Application layer
│   │   │   │   ┌─────────────────┐   │   │   │   │
│   │   │   │   │  Audit and logs <───────────────────  Monitoring layer
│   │   │   │   └─────────────────┘   │   │   │   │
│   │   │   └─────────────────────────┘   │   │   │
│   │   └─────────────────────────────────┘   │   │
│   └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

If one layer is bypassed, the next one takes over. An attacker who gets past the firewall still has to deal with SSH, then permissions, then access controls, and so on.

## Principle of least privilege {#least-privilege}

Every user, process and service must have only the **minimum permissions** needed to do its job:

- A web server does not need root access
- A backup script does not need an interactive shell
- A developer does not need `sudo` on a production server

> **Golden rule:** Never grant more rights than necessary. If a service can run without root, it **must** run without root.

## Default vs hardened {#comparison}

| Aspect           | Default installation       | Hardened system                     |
| ---------------- | -------------------------- | ----------------------------------- |
| SSH access       | Password allowed           | Keys only, root disabled            |
| Firewall         | None or permissive         | UFW enabled, deny-by-default policy |
| Services         | Many enabled by default    | Only the necessary services running |
| Updates          | Manual, irregular          | Automatic for security patches      |
| Users            | Usable root account        | Dedicated accounts, restricted sudo |
| Monitoring       | None                       | Fail2Ban, centralized logs, audit   |
| File permissions | System default (often 755) | Adjusted to the minimum necessary   |
| Kernel           | Default configuration      | Hardened sysctl parameters          |

## CIS Benchmarks {#cis}

The **CIS Benchmarks** (Center for Internet Security) are industry-recognized hardening guides. They provide precise recommendations for each Linux distribution (Ubuntu, Debian, RHEL, etc.) with two levels:

- **Level 1** — Essential measures, low impact on functionality
- **Level 2** — Stronger measures, which may limit some functionality

These benchmarks are an excellent basis for building a hardening policy. They are available for free at [cisecurity.org](https://www.cisecurity.org/cis-benchmarks).

## The mindset {#mindset}

The question is not "what can I add to secure my system?" but rather:

> **"What can I disable, remove or restrict?"**

A hardened system starts by blocking everything, then opens only what is necessary. This is the opposite of the default approach, which leaves everything open and tries to block known threats.

```bash
# Check what is currently running
systemctl list-units --type=service --state=running

# Check what is listening on the network
ss -tlnp

# Check who has sudo access
getent group sudo
```

For every running service, ask yourself: "do I need it?" If the answer is no, disable it.

## What this documentation covers {#overview}

This series of guides covers hardening step by step:

1. **Users and permissions** — Account management, sudo, file permissions → [see the guide](/en/help/hardening/users)
2. **Securing SSH** — Quick checklist and algorithm audit → [see the guide](/en/help/hardening/ssh)
3. **Linux firewall** — UFW, iptables, network filtering → [see the guide](/en/help/hardening/firewall)
4. **Services and processes** — Audit and disable what's unnecessary → [see the guide](/en/help/hardening/services)
5. **Updates and audit** — Automatic patches, Lynis, CVEs → [see the guide](/en/help/hardening/updates)
6. **Advanced security** — AppArmor, kernel, monitoring → [see the guide](/en/help/hardening/advanced)

## Going further {#next}

- [Users and permissions](/en/help/hardening/users) — the first step of hardening: controlling who has access to what
- [Securing SSH](/en/help/ssh/security) — the complete documentation on securing SSH
- [Introduction to cryptography](/en/help/cryptography/introduction) — understanding the underlying encryption mechanisms
