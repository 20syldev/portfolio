---
title: Everyday usage
description: Remote login, SCP, SFTP, SSH tunnels, local and remote port forwarding, SSHFS and remote command execution.
---

## Connect to a server {#connect}

```bash
# Basic connection
ssh user@192.168.1.10

# With a custom port
ssh -p 2222 user@192.168.1.10

# With a specific key
ssh -i ~/.ssh/id_ed25519_prod user@192.168.1.10
```

### Quick connection with mn or tote {#mn}

[mn](/en/help/linux/mn) lets you store your servers and connect to them with one key through the `mn conn` module. [tote](/en/help/linux/tote) is its successor, rewritten in Go, with its own data files. Both tools run the real `ssh`: they do not replace `~/.ssh/config`, they complement it.

```bash
# Open the connection manager
mn conn

# Connect without the menu (name or alias)
mn co prod

# Connect as another user, without editing the entry
mn co prod root
```

mn stores connections in `~/.config/mn/data/connexions.dat`, one record per line, in this format:

```
name:::via:::target:::user:::aliases:::ip:::desc
prod:::ssh:::prod-web-01:::deploy:::web,p1:::192.168.1.10:::Production web server
lab:::xe:::lab.internal::::::lb:::10.0.0.42:::Lab machine behind a bastion
```

| Field     | Role                                                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`    | Name of the entry                                                                                                                                      |
| `via`     | Command actually run. Empty or `ssh`: the native `ssh` client. Otherwise a command, or a template with `{host}`, `{ip}`, `{name}`, `{user}`, `{user@}` |
| `target`  | Argument passed as is to `ssh`. Ideally the name of a `Host` block in `~/.ssh/config`                                                                  |
| `user`    | Default user (empty: `ssh_config` decides)                                                                                                             |
| `aliases` | Comma-separated aliases                                                                                                                                |
| `ip`      | Informational only, never used to connect                                                                                                              |
| `desc`    | Free-form description                                                                                                                                  |

> **Note**: The old mn 1.1 lines (`label:::user@host:::desc:::type:::password:::cmd`) are not converted by mn 1.3: they are hidden from the menu and ignored by `mn co`. There is no stored password anymore, nor a `custom` type: a custom command goes in the `via` field.

From the interactive menu, select a server and press `Enter` to start the connection. The `/` key filters the list and `u` changes the login user.

With tote, the same connections are added from the command line and saved in `~/.config/tote/connections.toml` (one `[[connection]]` table per server):

```bash
# Add a connection with two aliases
tote co add web --target host1.example.org --user admin --alias w,www

# Go through a bastion
tote co add jump --target 10.0.0.5 --via 'ssh -t admin@jump.example.org {user@}{host}'

# Connect (a unique prefix of the name or of an alias is enough, 2 characters minimum by default)
tote co web

# Connect as another user
tote co web deploy
```

Without `via`, tote runs `ssh`, with `-l user -- target` when a user is set. The `via` command is split on spaces and run without a shell: quotes are rejected, so options like `ProxyCommand` belong in `~/.ssh/config`.

## Remote commands {#remote-cmd}

No need to open an interactive shell to run a one-off command:

```bash
# Run a single command
ssh user@192.168.1.10 "df -h"
```

```
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        50G   12G   36G  25% /
/dev/sdb1       500G  234G  241G  50% /data
```

```bash
# Chain several commands
ssh user@192.168.1.10 "cd /var/www && git pull && sudo systemctl restart app"

# Run a local script on the remote server
ssh user@192.168.1.10 < script.sh

# With sudo (requires a TTY)
ssh -t user@192.168.1.10 "sudo systemctl restart nginx"
```

The `-t` option forces the allocation of a pseudo-terminal, which is required for `sudo` and interactive applications.

## File transfer with SCP {#scp}

### Push — Send to a server

```bash
# Send a file
scp file.txt user@192.168.1.10:/home/user/

# Send a folder (recursive)
scp -r /local/project/ user@192.168.1.10:/var/www/

# With a custom port
scp -P 2222 file.txt user@192.168.1.10:/home/user/
```

### Pull — Fetch from a server

```bash
# Fetch a file
scp user@192.168.1.10:/var/log/app.log ./

# Fetch a folder
scp -r user@192.168.1.10:/backup/2026-03/ ./backups/
```

> **Note**: For large or incremental transfers, [rsync over SSH](/en/help/rsync/remote) is more efficient than SCP — it only transfers the differences and supports resuming after an interruption.

## Interactive transfer with SFTP {#sftp}

SFTP provides an interactive shell to browse and transfer files:

```bash
sftp user@192.168.1.10
```

```
Connected to 192.168.1.10.
sftp>
```

| Command | Description            |
| ------- | ---------------------- |
| `ls`    | List remote files      |
| `lls`   | List local files       |
| `cd`    | Change remote folder   |
| `lcd`   | Change local folder    |
| `get`   | Download a file        |
| `put`   | Upload a file          |
| `mkdir` | Create a remote folder |
| `rm`    | Delete a remote file   |
| `exit`  | Quit SFTP              |

```bash
sftp> cd /var/www
sftp> get config.json
Fetching /var/www/config.json to config.json
config.json                          100% 1234     1.2KB/s   00:00
sftp> put index.html
Uploading index.html to /var/www/index.html
index.html                           100% 5678     5.5KB/s   00:00
```

## SSH tunnels {#tunnels}

SSH tunnels let you redirect network traffic through an encrypted SSH connection. There are three types of tunnels.

### Local port forwarding {#local-forward}

Redirects a local port to a service reachable from the remote server. Useful for accessing a service that is not exposed to the Internet.

```bash
# Syntax: ssh -L local_port:target_host:target_port user@ssh_server
ssh -L 5432:localhost:5432 user@192.168.1.10
```

Local port 5432 is now redirected to the remote server's PostgreSQL:

```bash
# In another terminal, connect to the remote database through the tunnel
psql -h localhost -p 5432 -U dbuser mydb
```

```
┌──────────┐                           ┌───────────┐        ┌──────────────┐
│  Local   │  ────  SSH tunnel  ────>  │    SSH    │  ───>  │  PostgreSQL  │
│  client  │        port 5432          │   server  │        │  port 5432   │
└──────────┘                           └───────────┘        └──────────────┘
```

Another common example — accessing a web administration interface:

```bash
# Access a remote admin panel on port 8080
ssh -L 8080:localhost:8080 user@192.168.1.10
# Open http://localhost:8080 in the browser
```

### Remote (reverse) port forwarding {#remote-forward}

Redirects a port of the remote server to a local service. Useful for exposing a local development server.

```bash
# Syntax: ssh -R remote_port:local_host:local_port user@ssh_server
ssh -R 8080:localhost:3000 user@192.168.1.10
```

Port 8080 of the remote server now redirects to your local server on port 3000:

```
┌──────────┐                             ┌───────────┐
│  Client  │  <────  SSH tunnel  ──────  │    SSH    │
│  :3000   │         port 8080           │   server  │
└──────────┘                             └───────────┘
```

> **Note**: The SSH server must have `GatewayPorts yes` in `sshd_config` for the port to be reachable from machines other than the server itself.

### Dynamic tunnel (SOCKS proxy) {#dynamic}

Creates a local SOCKS5 proxy that routes all traffic through the SSH server:

```bash
ssh -D 1080 user@192.168.1.10
```

Configure your browser to use the SOCKS5 proxy on `localhost:1080`. All web traffic will go through the remote server.

### Useful options for tunnels

```bash
# -f: go to the background after authentication
# -N: do not open a remote shell (tunnel only)
ssh -f -N -L 5432:localhost:5432 user@192.168.1.10

# Close a background tunnel
pkill -f "ssh -f -N -L 5432"
```

## Connection multiplexing {#multiplex}

Multiplexing reuses an existing SSH connection for new sessions, eliminating the negotiation time:

```bash
# First connection (creates the socket)
ssh user@192.168.1.10

# Later connections — nearly instant
ssh user@192.168.1.10
scp file.txt user@192.168.1.10:
```

The full multiplexing configuration is detailed in the [SSH configuration file](/en/help/ssh/config#multiplex).

## Remote filesystem {#sshfs}

SSHFS lets you mount a remote directory as a local folder, over SSH.

### Installation

```bash
# Debian / Ubuntu
sudo apt install sshfs

# RHEL / Fedora
sudo dnf install fuse-sshfs

# Arch Linux
sudo pacman -S sshfs

# macOS
brew install macfuse sshfs
```

### Manual mount

```bash
# Create the mount point
mkdir -p ~/mnt/server

# Mount the remote folder
sshfs user@192.168.1.10:/var/www ~/mnt/server
```

```bash
# Check the mount
df -h ~/mnt/server
```

```
Filesystem                       Size  Used Avail Use% Mounted on
user@192.168.1.10:/var/www        50G   12G   36G  25% /home/user/mnt/server
```

Remote files are now accessible like local files. You can open, edit and save them normally.

### Common options

```bash
# With a custom port
sshfs -p 2222 user@192.168.1.10:/data ~/mnt/data

# With a specific key
sshfs -o IdentityFile=~/.ssh/id_ed25519_prod user@192.168.1.10:/var/www ~/mnt/server

# Allow access to other local users
sshfs -o allow_other user@192.168.1.10:/data ~/mnt/data

# Automatic reconnection after a drop
sshfs -o reconnect,ServerAliveInterval=15 user@192.168.1.10:/data ~/mnt/data
```

### Unmounting

```bash
# Clean unmount
fusermount -u ~/mnt/server

# macOS
umount ~/mnt/server

# Force the unmount if the server no longer responds
fusermount -uz ~/mnt/server
```

### Automatic mount via fstab

To mount automatically at boot, add this to `/etc/fstab`:

```
user@192.168.1.10:/var/www  /mnt/server  fuse.sshfs  defaults,_netdev,IdentityFile=/home/user/.ssh/id_ed25519,allow_other,reconnect  0  0
```

> **Note**: Mounting via fstab requires an SSH key without a passphrase or an SSH agent running at boot.

## Going further {#next}

- [Configuration file](/en/help/ssh/config) — host aliases, full multiplexing, advanced options
- [Security](/en/help/ssh/security) — harden the configuration, restrict keys
- [Troubleshooting](/en/help/ssh/troubleshooting) — fix connection errors
