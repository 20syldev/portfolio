---
title: Installing GPG
description: Install GnuPG on Debian, Ubuntu, Arch, macOS and Windows — check the version and set the recommended options.
---

## Installation {#install}

GnuPG is available on all major operating systems. Most Linux distributions include it by default.

### Debian / Ubuntu

```bash
sudo apt update && sudo apt install gnupg
```

GPG is usually already installed. This command upgrades it to the latest available version.

### Fedora / RHEL / CentOS

```bash
sudo dnf install gnupg2
```

### Arch Linux

```bash
sudo pacman -S gnupg
```

### macOS

```bash
# With Homebrew
brew install gnupg

# Recommended: install a graphical pinentry for the passphrase prompt
brew install pinentry-mac
```

After installing `pinentry-mac`, configure GPG to use it:

```bash
echo "pinentry-program $(which pinentry-mac)" >> ~/.gnupg/gpg-agent.conf
gpgconf --kill gpg-agent
```

### Windows

Two options:

- **WSL** (recommended) — Install through your Linux distribution in WSL (see Debian/Ubuntu above)
- **Gpg4win** — Download it from [gpg4win.org](https://gpg4win.org/) for a native Windows environment with a graphical interface (Kleopatra)

### Check the installation

```bash
gpg --version
```

```
gpg (GnuPG) 2.4.4
libgcrypt 1.10.3
```

> **Good practice**: Make sure you have at least **GPG 2.2** to get ed25519 support and modern features.

## Versions and features {#versions}

| Feature                    | GPG 2.2.x (LTS)      | GPG 2.4.x (stable)   |
| -------------------------- | -------------------- | -------------------- |
| ed25519 algorithm          | ✓                    | ✓                    |
| cv25519 curve (encryption) | ✓                    | ✓                    |
| AEAD (modern encryption)   | Experimental         | ✓ Native             |
| Keybox (new format)        | ✗                    | ✓                    |
| TPM support                | ✗                    | ✓                    |
| Native support             | Debian 11, Ubuntu 22 | Debian 12, Ubuntu 24 |

Both versions are fully compatible with GitHub and commit signing. If your system ships GPG 2.2, there is no need to upgrade to 2.4.

## Initial configuration {#config}

The main configuration file is located at `~/.gnupg/gpg.conf`. Here are the recommended options:

```bash
# Create the directory if it doesn't exist
mkdir -p ~/.gnupg
chmod 700 ~/.gnupg
```

Add to `~/.gnupg/gpg.conf`:

```ini
# Display long key IDs (16 chars) instead of short (8 chars)
keyid-format 0xlong

# Display full fingerprint
with-fingerprint

# Prefer strong algorithms
personal-digest-preferences SHA512 SHA384 SHA256
personal-cipher-preferences AES256 AES192 AES
personal-compress-preferences ZLIB BZIP2 ZIP Uncompressed

# Use SHA512 for signatures
cert-digest-algo SHA512
default-preference-list SHA512 SHA384 SHA256 AES256 AES192 AES ZLIB BZIP2 ZIP Uncompressed

# Default keyserver
keyserver hkps://keyserver.ubuntu.com

# Auto-retrieve keys when verifying signatures
auto-key-retrieve
```

> **Note**: The permissions of the `~/.gnupg/` folder must be `700` (read/write/execute for the owner only). GPG will refuse to work if the permissions are too open.

### GPG agent configuration

The `~/.gnupg/gpg-agent.conf` file controls passphrase caching:

```ini
# Cache the passphrase for 1 hour (3600 seconds)
default-cache-ttl 3600

# Maximum cache time: 4 hours
max-cache-ttl 14400
```

After changing it, restart the agent:

```bash
gpgconf --kill gpg-agent
```

## Going further {#next}

- [Key generation](/en/help/gpg/keys) — create your first GPG key pair
- [Signing your commits](/en/help/gpg/signing) — configure Git to sign automatically
- [Troubleshooting](/en/help/gpg/troubleshooting) — fix common installation problems
