---
description: "CLI tool to fetch GitHub release info without authentication."
longDescription: "Lightweight command-line tool to fetch release information, list assets and download from any public GitHub project — no authentication required."
---

## About {#about}

GFT (**G**itHub **F**etch **T**ool) is a lightweight command-line tool to fetch release information, list binary assets and download from any public GitHub project — no authentication required.

## Installation {#install}

Installation takes a single command via curl:

```bash
curl -fsSL https://dropr.sylvain.sh/bash/gft@latest/install.sh | sh
```

You can also install it manually by copying the script into `/usr/local/bin/`.

On Ubuntu 22.04, 24.04 and 26.04 and their derivatives, gft is also available in a Launchpad PPA, updated by `apt` like any other package:

```bash
sudo add-apt-repository ppa:20syldev/gft
sudo apt install gft
```

## Usage {#usage}

The basic syntax is simple:

```bash
gft <user/repo> [tag] [options]
```

![With no option, gft shows the latest release of a public repository: tag, links, source archives and ready-to-copy commands, then offers to download the archive (declined here)](/images/projects/gft/release)

Quick examples:

- `gft cli/cli` — Latest release
- `gft nodejs/node v22.0.0` — Specific version
- `gft cli/cli --releases` — List the latest releases
- `gft cli/cli --assets` — List binary assets
- `gft cli/cli --detect` — Auto-detect the binary for your OS
- `gft cli/cli --get "linux-amd64.deb"` — Download an asset
- `gft cli/cli --get linux-amd64 --checksum` — Download and verify SHA256
- `gft cli/cli --install` — Install the binary automatically
- `gft cli/cli --get linux-amd64 --dir ~/Downloads` — Choose the destination folder
- `gft cli/cli --source zip` — Download the source archive (non-interactive)
- `gft cli/cli --notes` — Release notes
- `gft cli/cli --json` — JSON output in a stable format
- `gft -- <repo> <tag>` — End the options: what follows is a repository or a tag
- `gft cli/cli --pre` — Include pre-releases
- `gft cli/cli v2.40.0..v2.50.0` — Compare two releases
- `gft stash list` — List the git stashes of the current repository
- `gft stash show 1` — View the diff of a stash
- `gft stash drop 0` — Delete a stash (with confirmation)
- `gft stash clean -y` — Delete everything without confirmation
- `gft update` — Update gft
- `gft delete` — Uninstall gft

Three of them in action, on the casey/just repository:

![--assets lists the files of a release, and --detect puts the one that suits your system first](/images/projects/gft/assets)

![A range of tags, and gft lists the releases within the interval with the GitHub comparison link](/images/projects/gft/compare)

![With --json, the output is stable and plugs straight into jq for scripts: here the number of assets, then the SHA-256 checksum of the Linux binary](/images/projects/gft/json)

## Features {#features}

- **Automatic detection** of the latest release
- **Listing of binary assets** without authentication — `--assets`
- **Listing of the latest releases** (first page) — `--releases`
- **Platform auto-detection** — finds the right binary for your OS/architecture
- **Download by pattern** — `--get pattern`
- **Automatic installation** of the binary into the PATH — `--install`
- **Non-interactive source archive** for scripts — `--source zip|tar`
- **SHA256 verification** after download — `--checksum`
- **Release notes** — `--notes`
- **Stable JSON output** for scripting — `--json`, same keys with or without `gh`, and `schema: 1` to detect a breaking change
- **Single destination folder** — `--dir` for downloads and the installed binary
- **Unambiguous commands** — `update`, `delete` and `stash` are only commands as the first argument, and `--` ends the options
- **Loading indicator** on network operations (`GFT_NO_SPINNER` to turn it off) and automatic ASCII fallback when the locale is not UTF-8 (`GFT_ASCII` to force it)
- **Quiet mode** — just the version number with `-q`
- **Version comparison** — `v1.0..v2.0`
- **Pre-releases** — `--pre`
- **Opening in the browser** — `--open`
- **Local cache** of responses with a configurable TTL (`GFT_CACHE_TTL`)
- **Built-in self-update** — `gft update`
- **Reading through `gh`** when it is installed and logged in, with the same JSON keys (the `source` field tells where the data came from)
- **Bash and Zsh completion** + built-in man page
- **Git stash management** — `gft stash list|show|drop|clean`
- **Non-interactive mode** — `-y`/`--yes` to delete stashes without confirmation

## Why gft? {#why}

gft stands out from the gh CLI on several points:

- **No authentication** required (scraping, no API)
- **No configuration** needed
- **Listing and installing** assets without a token
- **Built-in platform auto-detection**
- **Download by pattern** with integrity verification
- **Local cache** to avoid repeated network requests
- **Ultra-light** — about 60 KB versus ~50 MB for gh
- **Minimal dependencies** — curl and bash only
