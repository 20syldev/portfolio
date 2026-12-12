---
title: Securing SSH
description: SSH hardening checklist, algorithm audit with ssh-audit and removal of weak ciphers.
---

## Quick checklist {#checklist}

The complete SSH documentation covers each security measure in detail. Here is a summary with links to the corresponding sections:

| Measure                  | Priority | Detailed documentation                                      |
| ------------------------ | -------- | ----------------------------------------------------------- |
| Disable passwords        | Critical | [Disable passwords](/en/help/ssh/security#disable-password) |
| Disable root login       | Critical | [Disable root](/en/help/ssh/security#disable-root)          |
| Limit allowed users      | High     | [AllowUsers/AllowGroups](/en/help/ssh/security#allowusers)  |
| Install Fail2Ban         | High     | [Fail2Ban configuration](/en/help/ssh/security#fail2ban)    |
| Change the SSH port      | Medium   | [Change the port](/en/help/ssh/security#port)               |
| Use ed25519 keys         | High     | [Key management](/en/help/ssh/keys)                         |
| Restrict keys by command | Medium   | [Key restriction](/en/help/ssh/security#restrict-key)       |
| Enable 2FA               | Optional | [2FA authentication](/en/help/ssh/security#2fa)             |

> **Reminder:** Before changing `sshd_config`, keep an SSH session open. Test the syntax with `sudo sshd -t` before restarting the service.

## Recommended sshd configuration {#sshd-config}

Here is a summary of the essential directives to apply in `/etc/ssh/sshd_config`:

```bash
# --- Authentication ---
PermitRootLogin no
PasswordAuthentication no
ChallengeResponseAuthentication no
UsePAM no
MaxAuthTries 3
PubkeyAuthentication yes

# --- Access control ---
AllowGroups ssh-users
LoginGraceTime 30

# --- Session ---
ClientAliveInterval 300
ClientAliveCountMax 2
MaxSessions 3

# --- Security ---
X11Forwarding no
AllowTcpForwarding no
AllowAgentForwarding no
PermitTunnel no
```

```bash
# Validate syntax and restart
sudo sshd -t && sudo systemctl restart ssh
```

| Directive             | Recommended value | Explanation                                         |
| --------------------- | ----------------- | --------------------------------------------------- |
| `MaxAuthTries`        | 3                 | Limits authentication attempts                      |
| `LoginGraceTime`      | 30                | Seconds before disconnecting if not authenticated   |
| `ClientAliveInterval` | 300               | Ping every 5 min to detect dead sessions            |
| `ClientAliveCountMax` | 2                 | Disconnects after 2 unanswered pings (10 min)       |
| `X11Forwarding`       | no                | Disables graphical forwarding (useless on a server) |
| `AllowTcpForwarding`  | no                | Prevents using the server as a proxy                |

## Auditing SSH with ssh-audit {#ssh-audit}

[ssh-audit](https://github.com/jtesta/ssh-audit) is a tool that analyzes your SSH server's configuration and identifies weak, obsolete or vulnerable algorithms.

### Installation

```bash
# Debian / Ubuntu
sudo apt install ssh-audit

# Via pip (alternative)
pip install ssh-audit

# Docker (no install needed)
docker run --rm -it positronsecurity/ssh-audit target-server
```

### Running an audit

```bash
# Audit a remote server
ssh-audit 192.168.1.10

# Audit the local server
ssh-audit localhost

# Audit a server on a custom port
ssh-audit -p 2222 192.168.1.10
```

### Reading the results

```
# ssh-audit output example
(gen) banner: SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13
(gen) software: OpenSSH 9.6p1
(gen) compatibility: OpenSSH 8.5+, Dropbear SSH 2020.79+

(kex) curve25519-sha256                     -- [info] available since OpenSSH 7.4
(kex) diffie-hellman-group14-sha256         -- [info] available since OpenSSH 7.0
(kex) diffie-hellman-group1-sha1            -- [fail] removed (weak algorithm)

(key) ssh-ed25519                           -- [info] available since OpenSSH 6.5
(key) ssh-rsa                               -- [fail] using weak hashing algorithm

(mac) hmac-sha2-256-etm@openssh.com         -- [info] available since OpenSSH 6.2
(mac) hmac-sha1                             -- [warn] using weak hashing algorithm
```

| Indicator | Meaning                          | Action             |
| --------- | -------------------------------- | ------------------ |
| `[info]`  | Secure and supported algorithm   | Nothing to do      |
| `[warn]`  | Aging algorithm but not critical | Plan its removal   |
| `[fail]`  | Weak or vulnerable algorithm     | Remove immediately |

## Removing weak algorithms {#weak-algorithms}

After an audit, you need to remove the algorithms marked `[fail]` or `[warn]` in `/etc/ssh/sshd_config`.

### KexAlgorithms (key exchange)

```bash
# /etc/ssh/sshd_config
KexAlgorithms curve25519-sha256,curve25519-sha256@libssh.org,diffie-hellman-group16-sha512,diffie-hellman-group18-sha512
```

Algorithms to **remove**:

| Algorithm                     | Reason for removal                  |
| ----------------------------- | ----------------------------------- |
| `diffie-hellman-group1-sha1`  | 1024-bit DH key, SHA-1 broken       |
| `diffie-hellman-group14-sha1` | SHA-1 broken                        |
| `ecdh-sha2-nistp*`            | NIST curves, suspected NSA backdoor |

### Ciphers (encryption)

```bash
# /etc/ssh/sshd_config
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com,aes128-gcm@openssh.com,aes256-ctr,aes192-ctr,aes128-ctr
```

Algorithms to **remove**:

| Algorithm  | Reason for removal                            |
| ---------- | --------------------------------------------- |
| `3des-cbc` | Obsolete Triple DES, slow and vulnerable      |
| `aes*-cbc` | CBC mode vulnerable to padding oracle attacks |
| `arcfour*` | RC4, broken for years                         |

### MACs (integrity)

```bash
# /etc/ssh/sshd_config
MACs hmac-sha2-256-etm@openssh.com,hmac-sha2-512-etm@openssh.com,umac-128-etm@openssh.com
```

Algorithms to **remove**:

| Algorithm       | Reason for removal                   |
| --------------- | ------------------------------------ |
| `hmac-sha1`     | SHA-1 broken                         |
| `hmac-md5`      | MD5 broken for a long time           |
| `umac-64*`      | Tag too short (64 bits)              |
| missing `*-etm` | Prefer the Encrypt-then-MAC variants |

### HostKeyAlgorithms

```bash
# /etc/ssh/sshd_config
HostKeyAlgorithms ssh-ed25519,ssh-ed25519-cert-v01@openssh.com,rsa-sha2-512,rsa-sha2-256
```

> **Important:** Do not remove `rsa-sha2-*` if some clients do not support ed25519 yet. Check compatibility before restricting.

## Regenerating host keys {#host-keys}

If ssh-audit reports weak host keys (DSA, ECDSA, RSA < 3072 bits):

```bash
# Remove weak host keys
sudo rm /etc/ssh/ssh_host_dsa_key*
sudo rm /etc/ssh/ssh_host_ecdsa_key*

# Regenerate only ed25519 and RSA 4096
sudo ssh-keygen -t ed25519 -f /etc/ssh/ssh_host_ed25519_key -N ""
sudo ssh-keygen -t rsa -b 4096 -f /etc/ssh/ssh_host_rsa_key -N ""

# Restrict which host keys sshd uses
# /etc/ssh/sshd_config
HostKey /etc/ssh/ssh_host_ed25519_key
HostKey /etc/ssh/ssh_host_rsa_key
```

```bash
# Restart and verify
sudo sshd -t && sudo systemctl restart ssh
ssh-audit localhost
```

> **Note:** After regenerating the host keys, clients will see a "host key has changed" warning. This is normal — they will have to accept the new key. Warn users before proceeding.

## Post-audit verification {#verify}

After applying the changes, run ssh-audit again to confirm:

```bash
# Full audit
ssh-audit 192.168.1.10

# Policy check against a hardening standard
ssh-audit --policy /path/to/policy.txt 192.168.1.10
```

The goal is to get zero `[fail]` and ideally zero `[warn]`.

```bash
# Quick check: list enabled algorithms on the server
sudo sshd -T | grep -E '^(kex|cipher|mac|hostkeyalgorithms)'
```

## Going further {#next}

- [Complete SSH security](/en/help/ssh/security) — detailed guide with Fail2Ban, key restrictions and 2FA
- [SSH key management](/en/help/ssh/keys) — generating and deploying ed25519 keys
- [Linux firewall](/en/help/hardening/firewall) — filter network traffic upstream of SSH
