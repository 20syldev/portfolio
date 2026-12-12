---
title: Installing rsync
description: Install rsync on Debian, Ubuntu, RHEL, Arch, macOS and Windows — and pick the right version.
---

## Installation {#install}

Rsync comes preinstalled on most Linux distributions and on macOS. Here is how to install or update it.

### Debian / Ubuntu

```bash
# Install rsync
sudo apt update
sudo apt install rsync

# Check the installation
rsync --version
```

### RHEL / CentOS / Fedora / AlmaLinux

```bash
# Fedora / RHEL 9+
sudo dnf install rsync

# CentOS 7 / RHEL 7
sudo yum install rsync

# Check the installation
rsync --version
```

### Arch Linux

```bash
sudo pacman -S rsync
```

### macOS

```bash
# Rsync is preinstalled on macOS but often in an old version (2.6.x)
# To get the latest version (3.2+):
brew install rsync

# Check the version
rsync --version
```

### Windows (WSL)

```bash
# In WSL (Windows Subsystem for Linux)
sudo apt install rsync

# Or via Cygwin / MSYS2 on native Windows
```

## Versions and features {#versions}

| Version   | Key new features                                                                       |
| --------- | -------------------------------------------------------------------------------------- |
| **3.0.x** | Incremental protocol, ACL and xattr support                                            |
| **3.1.x** | Incremental recursive transfer, `--info` and `--debug` options                         |
| **3.2.x** | zstd and lz4 compression (`--compress-choice`), xxhash checksum, security improvements |
| **3.3.x** | Performance optimization, security fixes, improved link support                        |

> **Tip**: Check your version with `rsync --version`. To benefit from zstd compression and xxhash checksums, you need rsync **3.2.3 or higher on both machines** (source and destination).

## Going further {#next}

- [Basic usage](/en/help/rsync/basics) — essential options and first examples
- [Remote transfers](/en/help/rsync/remote) — configure SSH and daemon mode
