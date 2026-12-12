---
title: SSH key management
description: Generate ed25519 and RSA keys, ssh-copy-id, the SSH agent, multi-key deployment and good storage practices.
---

## Generate a key pair {#generate}

```bash
ssh-keygen -t ed25519 -C "user@machine"
```

```
Generating public/private ed25519 key pair.
Enter file in which to save the key (/home/user/.ssh/id_ed25519):
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /home/user/.ssh/id_ed25519
Your public key has been saved in /home/user/.ssh/id_ed25519.pub
The key fingerprint is:
SHA256:xR8wFv3J5K2pGhN7dQ... user@machine
The key's randomart image is:
+--[ED25519 256]--+
|        .o+*Bo.  |
|       . .oO+=   |
|        o =.*.o  |
|       . + o.=.  |
|        S . o..  |
|         . o.o   |
|          +.o.   |
|         .E=o    |
|          o=+.   |
+----[SHA256]-----+
```

- **Passphrase** — Strongly recommended. It protects the private key if the file is stolen. The [SSH agent](#agent) saves you from retyping it on every connection.
- **File** — `~/.ssh/id_ed25519` by default. Use a descriptive name to [manage several keys](#multi).

### RSA fallback (older systems)

Some servers or network devices do not support ed25519. In that case:

```bash
ssh-keygen -t rsa -b 4096 -C "user@machine"
```

### Available algorithms

| Algorithm | Key size     | Security  | Compatibility | Recommendation         |
| --------- | ------------ | --------- | ------------- | ---------------------- |
| ed25519   | 256 bits     | Excellent | Modern        | Recommended by default |
| RSA       | 4096 bits    | Very good | Universal     | Fallback if needed     |
| ECDSA     | 256/384 bits | Good      | Good          | Avoid (NIST curves)    |
| DSA       | 1024 bits    | Weak      | Legacy        | Obsolete, do not use   |

## Deploy the public key {#deploy}

### With ssh-copy-id (recommended)

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@192.168.1.10
```

```
/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "/home/user/.ssh/id_ed25519.pub"
/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s)
/usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys
user@192.168.1.10's password:

Number of key(s) added: 1

Now try logging into the machine, with:   "ssh 'user@192.168.1.10'"
and check to make sure that only the key(s) you wanted were added.
```

### Manual method

If `ssh-copy-id` is not available:

```bash
cat ~/.ssh/id_ed25519.pub | ssh user@192.168.1.10 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

### Check key-based login

```bash
ssh -i ~/.ssh/id_ed25519 user@192.168.1.10
```

If the passphrase is requested (the key's passphrase, not the server password), the key is correctly deployed.

### Required permissions

Permissions must be strict, otherwise SSH rejects the key:

| File/Folder              | Permission | Command                            |
| ------------------------ | ---------- | ---------------------------------- |
| `~/.ssh/`                | `700`      | `chmod 700 ~/.ssh`                 |
| `~/.ssh/authorized_keys` | `600`      | `chmod 600 ~/.ssh/authorized_keys` |
| Private key              | `600`      | `chmod 600 ~/.ssh/id_ed25519`      |
| Public key               | `644`      | `chmod 644 ~/.ssh/id_ed25519.pub`  |
| `~/.ssh/config`          | `600`      | `chmod 600 ~/.ssh/config`          |

## SSH agent {#agent}

The SSH agent keeps decrypted keys in memory so you don't have to retype the passphrase on every connection.

```bash
# Start the agent (if not already running)
eval "$(ssh-agent -s)"
```

```
Agent pid 12345
```

```bash
# Add a key to the agent
ssh-add ~/.ssh/id_ed25519
```

```
Enter passphrase for /home/user/.ssh/id_ed25519:
Identity added: /home/user/.ssh/id_ed25519 (user@machine)
```

```bash
# List the loaded keys
ssh-add -l
```

```
256 SHA256:xR8wFv3J5K2pGhN7dQ... user@machine (ED25519)
```

### Agent persistence

By default, the agent exits with the terminal. To make it persistent, add this to `~/.bashrc`:

```bash
# Start SSH agent if not running
if [ -z "$SSH_AUTH_SOCK" ]; then
    eval "$(ssh-agent -s)" > /dev/null
fi
```

> **Note**: On modern distributions with a desktop environment (GNOME, KDE), an SSH agent is often already running through `gnome-keyring` or `kwallet`.

## Manage multiple keys {#multi}

For different servers or services, create dedicated keys with explicit names:

```bash
# Key for GitHub
ssh-keygen -t ed25519 -C "github" -f ~/.ssh/id_ed25519_github

# Key for the production server
ssh-keygen -t ed25519 -C "production" -f ~/.ssh/id_ed25519_prod

# Key for rsync backups
ssh-keygen -t ed25519 -C "rsync-backup" -f ~/.ssh/id_rsync
```

Associate each key with its host in [~/.ssh/config](/en/help/ssh/config):

```
Host github.com
    IdentityFile ~/.ssh/id_ed25519_github

Host prod
    HostName 192.168.1.10
    User deployer
    IdentityFile ~/.ssh/id_ed25519_prod
```

## Remove or revoke a key {#revoke}

### Remove a key from a remote server

```bash
# Edit the authorized_keys file on the server
ssh user@192.168.1.10 "nano ~/.ssh/authorized_keys"
```

Delete the line matching the public key to revoke. Each line contains the key type, the key, and the comment:

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5... user@machine
```

### Remove a local key

```bash
# Remove from the agent
ssh-add -d ~/.ssh/id_ed25519

# Delete the files
rm ~/.ssh/id_ed25519 ~/.ssh/id_ed25519.pub
```

> **Security tip**: Never share your private key. If it is compromised, revoke it immediately on every server where it is deployed and generate a new pair.

## Going further {#next}

- [Configuration file](/en/help/ssh/config) — manage host aliases and per-server keys
- [Security](/en/help/ssh/security) — restrict an SSH key to a specific command
- [Remote transfers with rsync](/en/help/rsync/remote) — using SSH keys for rsync
