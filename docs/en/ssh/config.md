---
title: SSH configuration file
description: Master ~/.ssh/config to manage host aliases, per-server keys, connection options and multiplexing.
---

## Why use ~/.ssh/config? {#intro}

Without a configuration file:

```bash
ssh -i ~/.ssh/id_ed25519_prod -p 2222 deployer@192.168.1.10
```

With a configured alias:

```bash
ssh prod
```

The `~/.ssh/config` file centralizes connection options per host. All SSH tools (ssh, scp, sftp, rsync, git) use it automatically.

## File structure {#structure}

```bash
# ~/.ssh/config

# Global configuration (applies to all hosts)
Host *
    ServerAliveInterval 60
    ServerAliveCountMax 3
    AddKeysToAgent yes

# Production server
Host prod
    HostName 192.168.1.10
    User deployer
    Port 2222
    IdentityFile ~/.ssh/id_ed25519_prod

# Staging server
Host staging
    HostName 192.168.1.20
    User deployer
    IdentityFile ~/.ssh/id_ed25519_prod
```

Each `Host` block defines an alias. Directives are read from top to bottom — the first match wins, except for `Host *`, which applies everywhere.

## Common Host blocks {#examples}

### Production server

```bash
Host prod
    HostName 192.168.1.10
    User deployer
    Port 2222
    IdentityFile ~/.ssh/id_ed25519_prod
    IdentitiesOnly yes
```

```bash
# Usage
ssh prod
scp file.txt prod:/var/www/
rsync -avhP /local/ prod:/var/www/
```

### GitHub SSH

```bash
Host github.com
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_github
    IdentitiesOnly yes
```

```bash
# Test the connection
ssh -T github.com
```

```
Hi username! You've successfully authenticated, but GitHub does not provide shell access.
```

### Bastion / Jump host

To reach a server that is only accessible through a bastion:

```bash
# The bastion (reachable from the Internet)
Host bastion
    HostName bastion.example.com
    User admin
    IdentityFile ~/.ssh/id_ed25519

# The internal server (only reachable through the bastion)
Host internal
    HostName 10.0.0.50
    User deployer
    ProxyJump bastion
```

```bash
# Direct connection — SSH goes through the bastion automatically
ssh internal
```

```
┌──────────┐                ┌───────────┐                ┌─────────────┐
│  Local   │  ──  SSH  ──>  │  Bastion  │  ──  SSH  ──>  │  Internal   │
│  client  │                │  public   │                │  10.0.0.50  │
└──────────┘                └───────────┘                └─────────────┘
```

### Wildcard — Several similar servers

```bash
# All servers of the dev network
Host *.dev.internal
    User developer
    IdentityFile ~/.ssh/id_ed25519
    ProxyJump bastion

Host db.dev.internal
    LocalForward 5432 localhost:5432
```

```bash
ssh app.dev.internal
ssh db.dev.internal    # + automatic PostgreSQL tunnel
```

## Useful options {#options}

| Directive             | Description                                          | Example                  |
| --------------------- | ---------------------------------------------------- | ------------------------ |
| `HostName`            | IP address or DNS name of the server                 | `192.168.1.10`           |
| `User`                | Default remote user                                  | `deployer`               |
| `Port`                | SSH port of the server                               | `2222`                   |
| `IdentityFile`        | Path to the private key                              | `~/.ssh/id_ed25519_prod` |
| `IdentitiesOnly`      | Use only the specified key (not the agent's keys)    | `yes`                    |
| `ProxyJump`           | Go through a bastion                                 | `bastion`                |
| `ServerAliveInterval` | Send a keepalive every N seconds                     | `60`                     |
| `ServerAliveCountMax` | Number of unanswered keepalives before disconnecting | `3`                      |
| `ForwardAgent`        | Forward the SSH agent to the remote server           | `yes`                    |
| `AddKeysToAgent`      | Automatically add keys to the agent                  | `yes`                    |
| `Compression`         | Enable compression (useful on slow connections)      | `yes`                    |
| `LocalForward`        | Permanent local tunnel                               | `5432 localhost:5432`    |
| `RequestTTY`          | Force/prevent TTY allocation                         | `force` / `no`           |

## Connection multiplexing {#multiplex}

Multiplexing reuses an existing SSH connection for later sessions, avoiding the negotiation and authentication time.

```bash
# ~/.ssh/config

Host *
    ControlMaster auto
    ControlPath ~/.ssh/sockets/%r@%h-%p
    ControlPersist 600
```

```bash
# Create the folder for the sockets
mkdir -p ~/.ssh/sockets
```

| Directive            | Description                                                   |
| -------------------- | ------------------------------------------------------------- |
| `ControlMaster auto` | Creates a master socket if none exists, otherwise reuses it   |
| `ControlPath`        | Socket path (`%r` = user, `%h` = host, `%p` = port)           |
| `ControlPersist`     | Socket lifetime after the last session is closed (in seconds) |

### Comparison with and without multiplexing

```bash
# Without multiplexing — each connection negotiates from scratch
time ssh prod "echo ok"    # ~0.8s

# With multiplexing — reuses the existing connection
time ssh prod "echo ok"    # ~0.05s
```

### Manage multiplexed connections

```bash
# Check the state of a master connection
ssh -O check prod

# Cleanly close a master connection
ssh -O exit prod

# Force close
ssh -O stop prod
```

## mn, tote and ~/.ssh/config {#mn-vs-config}

[mn](/en/help/linux/mn), [tote](/en/help/linux/tote) (its successor) and `~/.ssh/config` can all manage your SSH connections, but in complementary ways:

| Criterion       | ~/.ssh/config                        | mn conn                                    | tote co                                                |
| --------------- | ------------------------------------ | ------------------------------------------ | ------------------------------------------------------ |
| Interface       | Text file, manual editing            | Interactive menu (TUI)                     | Interactive interface, `Ctrl+K` palette, command line  |
| Used by         | All SSH tools (ssh, scp, rsync, git) | mn only                                    | tote only                                              |
| Storage         | `~/.ssh/config`                      | `~/.config/mn/data/connexions.dat`         | `~/.config/tote/connections.toml`                      |
| Fields          | All SSH directives                   | name, via, target, user, aliases, ip, desc | name, via, target, user, aliases, ip, desc             |
| Custom commands | No                                   | Yes (`via` field, command or template)     | Yes (`--via` option, command or template)              |
| Quick search    | `ssh <alias>` in memory              | `/` filter, aliases, `mn co <name>`        | `/` filter, aliases, prefix, `tote co <name>`          |
| Use case        | Permanent technical configuration    | Quick interactive access, visual inventory | Quick interactive or scripted access, visual inventory |

The `target` field of an mn or tote connection is passed as is to `ssh`, which matches it against the name of a `Host` block in `~/.ssh/config`. The `ip` address is never used to connect. The tools therefore combine instead of competing: the `Host` block holds the technical configuration, while the mn or tote connection gives a short name, aliases and one-key access.

**Recommendation:** Use `~/.ssh/config` for technical configuration (keys, ports, advanced options) and [mn](/en/help/linux/mn) or [tote](/en/help/linux/tote) to quickly navigate between your servers from the terminal.

## Going further {#next}

- [Security](/en/help/ssh/security) — harden the configuration, Fail2Ban
- [Troubleshooting](/en/help/ssh/troubleshooting) — fix connection errors
