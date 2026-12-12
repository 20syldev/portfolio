---
title: Introduction to SSH
description: Overview of the SSH protocol, use cases, client-server architecture and a commented first connection.
---

## What is SSH? {#intro}

**SSH** (Secure Shell) is a cryptographic network protocol that lets you connect to a remote machine securely. It replaces the old unencrypted protocols such as Telnet and rlogin, which were used before the 2000s.

**OpenSSH** is the standard implementation, preinstalled on nearly every Linux distribution and on macOS. On Windows, it is available through WSL or through the OpenSSH client built into Windows 10 and later.

### Key features

- **Encrypted connection** — All communication goes through an encrypted tunnel (AES, ChaCha20), protecting against network eavesdropping.
- **Key authentication** — Passwordless login thanks to a public/private key pair, which is more secure and can be automated.
- **File transfer** — SCP and SFTP let you copy files between machines over SSH.
- **Tunnels and port forwarding** — Redirect remote or local ports through an encrypted tunnel to reach services that would otherwise be inaccessible.
- **Agent forwarding** — Pass your SSH identity through several servers without copying your private key.

### Why SSH?

| Criterion      | SSH                   | Telnet             | FTP                    |
| -------------- | --------------------- | ------------------ | ---------------------- |
| Encryption     | Yes (AES, ChaCha20)   | No                 | No (except FTPS)       |
| Authentication | Public key / password | Plaintext password | Plaintext password     |
| Default port   | 22                    | 23                 | 21                     |
| File transfer  | SCP, SFTP             | No                 | Yes                    |
| Tunneling      | Yes                   | No                 | No                     |
| Modern usage   | Standard everywhere   | Obsolete           | Replaced by SFTP/rsync |

## Client-server architecture {#architecture}

SSH works in client-server mode:

1. The **server** (`sshd`) listens on port 22 and waits for incoming connections
2. The **client** (`ssh`) initiates the connection and authenticates
3. Once authenticated, the client gets a remote shell or runs a command

```
┌──────────┐                            ┌───────────┐
│  Client  │  ────  TCP port 22  ────>  │  Server   │
│  (ssh)   │                            │  (sshd)   │
│          │  1. Key exchange           │           │
│          │  2. Authentication         │           │
│          │  3. Encrypted session      │           │
│          │                            │           │
│          │  <───────────────────────  │           │
└──────────┘                            └───────────┘
```

The initial key exchange (Diffie-Hellman) establishes a shared secret without ever sending it over the network. After that, the whole session is encrypted symmetrically.

## Your first SSH connection {#example}

```bash
ssh user@192.168.1.10
```

```
The authenticity of host '192.168.1.10 (192.168.1.10)' can't be established.
ED25519 key fingerprint is SHA256:xR8wFv3J5K2pG...dN7mQ.
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
Warning: Permanently added '192.168.1.10' (ED25519) to the list of known hosts.
user@192.168.1.10's password:
Welcome to Ubuntu 24.04 LTS (GNU/Linux 6.8.0-45-generic x86_64)

user@server:~$
```

- `The authenticity of host...` — On the first connection, SSH shows the server's fingerprint. Check it with the administrator to make sure you are connecting to the right server (protection against MITM attacks).
- `Permanently added...` — The fingerprint is stored in `~/.ssh/known_hosts` for future connections.
- `user@server:~$` — You are connected to the remote server with an interactive shell.

> **Note**: On later connections, SSH automatically checks the stored fingerprint. If it changes (server reinstalled, MITM attack), SSH refuses the connection and displays a warning.

## Common use cases {#usecases}

- **System administration** — Manage remote servers (Linux, routers, NAS)
- **Deployment** — Push code to a production server
- **Secure transfer** — Copy files with SCP, SFTP or [rsync over SSH](/en/help/rsync/remote)
- **Git** — Clone and push repositories over the [SSH protocol](/en/help/git/workflow)
- **Centralized management** — Store and organize your SSH connections with [mn](/en/help/linux/mn) (`mn conn`) or [tote](/en/help/linux/tote) (`tote co`)

## Going further {#next}

- [Installation](/en/help/ssh/installation) — install and configure the OpenSSH client and server
- [Key management](/en/help/ssh/keys) — generate keys, SSH agent, multiple keys
- [Everyday usage](/en/help/ssh/usage) — connections, SCP, tunnels, SSHFS
