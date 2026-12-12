---
description: "Interactive terminal menu for SSH connections, repos, aliases, functions and plugins."
longDescription: "Interactive CLI tool to manage SSH connections, GitHub repositories, Bash aliases and shell functions. Extensible plugin system, Bash/zsh completion, installation via curl with an interactive TUI."
---

## About {#about}

mn (**M**a**n**ual) is an interactive terminal menu to manage SSH connections, GitHub repositories, Bash aliases, shell functions and personal documentation — all in one place.

## mn becomes tote {#tote}

mn is evolving into [tote](/en/project/tote): the same connections, repositories, aliases and functions, rewritten in Go with a full-screen interface and light and dark themes.
tote has been published since version 1.0.0 and is now at 1.1.0, with an Ubuntu PPA. mn has been in maintenance mode since version 1.3.0: it only receives regression and security fixes, with no new features; it can still be installed and works as before. Migrating mn's data goes through a separate script, `scripts/import.sh`, which first shows what it would import and writes nothing without the `--apply` option. The [tote guide](/en/help/linux/tote) covers the installation, the interface and this migration.

![The same connections in mn, then in tote, its successor](/images/projects/mn/evolution)

## Installation {#install}

Installation takes a single command via curl:

```bash
curl -fsSL https://dropr.sylvain.sh/bash/mn@latest/install.sh | bash
```

The command opens an interactive menu to set the language and the editor (compatible with `| sh`, which then shows a numbered menu). You can also install manually with `./install.sh`. Running the same command again updates an existing installation.

## Modules {#modules}

mn offers several modules, accessible directly from the main menu or through shortcuts:

- `mn conn` — SSH connections and custom commands
- `mn repos` — GitHub repositories, opened in the configured editor
- `mn alias` — Bash aliases with automatic sync to `~/.bash_aliases`
- `mn funcs` — Shell functions with sync to `~/.bash_functions`
- `mn docs` — Internal documentation in Markdown
- `mn config` — Configuration: editor, language, CDN and environment reload
- `mn help` — Help
- `mn plugin` — Plugin manager (`list`, `install`, `remove`, `info`)

Short aliases are also supported: `mn r` (repos), `mn a` (alias), `mn f` (funcs), `mn d` (docs), `mn c` (config), `mn h` (help).

![Main menu of mn, with its modules and those of the plugins](/images/projects/mn/home)

## Navigation {#navigation}

The navigation is designed to be fast and intuitive:

- `↑` / `k` — Up
- `↓` / `j` — Down
- `←` / `→` — Previous / next page
- `Enter` — Select / run
- `Space` — Check / uncheck (checkbox menus)
- `e` — Edit the selected entry
- `d` — Delete the selected entry
- `v` — View details
- `r` — Back to the main menu
- `q` — Quit

The choice menus (language, editor, connection type) use the same arrow navigation — `↑`/`↓` to select, `Enter` to confirm.

![SSH connections, with their aliases, and the command launched for the selected line](/images/projects/mn/connections)

## Features {#features}

- **SSH/Custom connections** — store servers with label, IP, type (SSH or custom command) and optional password
- **GitHub repositories** — create aliases to your local directories and open them in the configured editor (VS Code, vim, nano...)
- **Bash aliases** — add, edit, delete aliases with automatic sync to `~/.bash_aliases`
- **Shell functions** — manage complex Bash functions with sync to `~/.bash_functions`
- **Documentation** — read internal Markdown files directly in the terminal
- **Configuration** — edit the configuration files and reload the environment on the fly
- **Plugins** — install, manage and remove third-party plugins via `mn plugin`
- **Shell completion** — Bash and zsh completion for all commands and subcommands
- **Configurable CDN** — download source configurable via `mn config` → `[C]`
- **Configurable editor** — vi, vim, nano, zed, VS Code or custom, chosen at install or via `mn config`
- **Multilingual interface** — French and English, chosen at installation or via `mn config`
- **Self-registering modules** — main menu built dynamically by priority, extensible via plugins

![Bash aliases, synced to ~/.bash_aliases](/images/projects/mn/aliases)

## Data format {#data}

All the data is stored in `~/.config/mn/data/` in `.dat` files with `:::` as the separator.
The files are sorted alphabetically and can be edited manually.
