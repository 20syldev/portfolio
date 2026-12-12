---
title: Introduction to rsync
description: Overview of rsync, the delta algorithm, key features and general syntax — with a first commented example.
---

## What is rsync? {#intro}

The complete guide to **rsync**, the reference tool for fast, incremental file synchronization on Linux, macOS and Windows (WSL).

### Key features

- **Delta algorithm** — Only transfers the differences between source and destination, saving bandwidth and transfer time.
- **Versatile** — Works locally, over SSH, or in daemon mode. Ideal for backups, deployments and migrations.
- **Preservation** — Keeps permissions, timestamps, symbolic links, owners and groups thanks to archive mode (`-a`).
- **Transfer resume** — Resumes interrupted transfers without starting over thanks to the `--partial` option.

### Why rsync?

Rsync has been the standard file synchronization tool on Unix/Linux for more than 25 years. It outperforms `cp` and `scp` in many scenarios:

- **Bandwidth savings** — The delta algorithm only transfers the modified blocks, not whole files.
- **Automatic resume** — An interrupted transfer picks up where it stopped with `--partial` or `-P`.
- **Secure transport** — SSH is the default transport, no extra configuration needed.
- **Dry-run** — Test your commands safely with `-n` before running them.
- **Incremental backups** — Create daily snapshots with `--link-dest` without duplicating disk space.
- **Powerful filtering** — Exclude or include files by pattern with `--exclude` and `--include`.

## General syntax {#syntax}

```bash
rsync [OPTIONS] SOURCE... DESTINATION
```

The source and destination can be local or remote paths (`user@host:path`). See the following sections for detailed examples.

## Your first rsync command {#example}

Here is a complete example with what rsync actually prints in the terminal:

```bash
rsync -avh ~/Documents/ /media/external-drive/Documents/
```

```
sending incremental file list
report-Q4.pdf
invoices/
invoices/2026-01.pdf
invoices/2026-02.pdf
photos/
photos/birthday.jpg

sent 47.23M bytes  received 1.12K bytes  9.45M bytes/sec
total size is 47.23M  speedup is 1.00
```

- `sending incremental file list` — rsync lists the files to transfer in real time ("incremental" means it builds the list during the transfer, not before).
- The file lines — each transferred item is displayed. Directories end with `/`.
- `speedup is 1.00` — on a first copy, all files are transferred. On subsequent syncs, this number will be much higher than 1 (e.g. 45 means rsync only transferred 1/45th of the total size).

> **Best practice**: Add `-n` to simulate without changing anything: `rsync -avhn ~/Documents/ /media/external-drive/Documents/`

## Going further {#next}

- [Installation](/en/help/rsync/installation) — install rsync on your OS
- [Basic usage](/en/help/rsync/basics) — essential options and practical examples
- [Advanced options](/en/help/rsync/advanced) — filters, compression, incremental snapshots
