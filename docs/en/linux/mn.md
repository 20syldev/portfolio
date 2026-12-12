---
title: "Dynamic terminal manual"
description: "Interactive terminal interface to manage SSH connections, GitHub repos, aliases and Bash functions from a navigable menu."
---

> **mn is evolving into tote**: same domains, rewritten in Go. mn is still installable and works as before; it has been in maintenance mode since version 1.3.0 and only receives regression and security fixes. See [mn becomes tote](#tote).

## Installation {#install}

### Via curl (recommended)

```bash
curl -fsSL https://dropr.sylvain.sh/bash/mn@latest/install.sh | bash
```

The installer starts an interactive TUI (arrow-key selectors) to choose the language and the editor — using `| sh` also works but shows a numbered menu instead. If run from the source repository, the files are copied locally instead of being downloaded. An installation log is saved in `/tmp/`.

### Manual installation from the local repository

```bash
./install.sh
```

## Update {#update}

```bash
mn update
```

`mn update` loads an updater (`lib/update.sh`) that first downloads all the files into a temporary folder and only touches the installation once each one has been verified; it refuses to replace a version with an older one.

Or by running the install command again — the installer detects an existing installation and updates the files without touching the data:

```bash
curl -fsSL https://dropr.sylvain.sh/bash/mn@latest/install.sh | bash
```

## Uninstallation {#uninstall}

```bash
mn uninstall
```

Or via `mn config` → **Uninstall**, or via curl:

```bash
curl -fsSL https://dropr.sylvain.sh/bash/mn@latest/delete.sh | bash
```

A checkbox menu lets you choose what is removed: **Core** (binaries, lib, modules), **Config** (language, editor, CDN), **Data** (`.dat` files) and/or **Plugins**. Unchecked components are kept.

## Usage {#usage}

### Open the main menu

```bash
mn
```

### Direct access to the modules

```bash
mn conn        # SSH/Custom connections (or mn co)
mn repos       # GitHub repos
mn alias       # Bash aliases
mn funcs       # Shell functions
mn docs        # Internal documentation
mn config      # Configuration
mn help        # Help
mn plugin      # Plugin manager
mn update      # Update mn
mn uninstall   # Uninstall mn
```

The short forms are also supported: `mn co` (connections), `mn r` (repos), `mn a` (aliases), `mn f` (funcs), `mn d` (docs), `mn c` (config), `mn h` (help).

### Connect without the interface {#co}

`mn co` accepts a connection name or alias and connects directly, without opening the menu:

```bash
mn co web          # connect using any name or alias
mn co web root     # connect as another user, without editing the entry
mn co -l           # flat list, usable in a script
```

## Navigation {#navigation}

| Key       | Action                                     |
| --------- | ------------------------------------------ |
| `↑` / `k` | Move up in the menu                        |
| `↓` / `j` | Move down in the menu                      |
| `←` / `→` | Previous / next page                       |
| `Enter`   | Select / run                               |
| `Space`   | Check / uncheck (checkbox)                 |
| `e`       | Edit the selected item                     |
| `d`       | Delete the selected item                   |
| `v`       | View details                               |
| `/`       | Filter the list (connections)              |
| `u` / `U` | Change / choose the connection user        |
| `c`       | Send the command line back to the terminal |
| `r`       | Back to the main menu                      |
| `q`       | Quit                                       |

The choice menus (language, editor, connection type) use an arrow-key selector — `↑`/`↓` to navigate, `Enter` to confirm, `r`/`q` to cancel. Boolean fields use `←`/`→` and `Space` to toggle.

## Features {#features}

- **SSH/Custom connections** — store servers with the command actually run, several aliases per host, a cached IP and a user chosen at connection time, filter the list with `/`, then connect with a single key or with `mn co` (see the [SSH guide](/en/help/ssh/usage#mn) for more details)
- **GitHub repos** — create aliases to local directories, with a configurable root folder, and open them directly in the configured editor (VS Code, vim, nano...) (to download GitHub releases from the terminal, see [gft](/en/help/linux/gft))
- **Bash aliases** — add, edit, delete aliases with automatic synchronization into a marked block of `~/.bash_aliases`
- **Shell functions** — manage complex Bash functions with synchronization into a marked block of `~/.bash_functions`
- **Documentation** — read internal Markdown files directly in the terminal
- **Configuration** — edit the configuration files, reload the environment and configure the source CDN
- **Plugins** — install, manage and remove third-party plugins via `mn plugin`
- **Shell completion** — Bash and zsh completion installed in the system or user directory
- **Multilingual interface** — French and English, selectable at installation or via `mn config`

## File structure {#structure}

```
~/.config/mn/
├── mn                 # Main entry point
├── VERSION            # Installed version
├── manifest           # List of distributable files
├── .lang              # Configured language
├── .editor            # Configured editor
├── .cdn               # Custom CDN source (if changed)
├── .repos             # Repos root folder
├── lib/
│   ├── core.sh        # Config, colors, utilities
│   ├── crud.sh        # Generic CRUD engine
│   ├── ui.sh          # Menu rendering and input handling
│   ├── module.sh      # Module registry
│   ├── plugin.sh      # Plugin manager
│   ├── update.sh      # Staged update (loaded on demand)
│   └── dat.sh         # Helpers for data files
├── modules/
│   ├── connexions.sh  # SSH/Custom module
│   ├── repos.sh       # Repos module
│   ├── alias.sh       # Aliases module
│   ├── funcs.sh       # Functions module
│   ├── docs.sh        # Documentation module
│   └── config.sh      # Configuration module
├── plugins/           # Third-party plugins (<name>/mn.sh)
├── completions/
│   ├── mn.bash        # Bash completion
│   └── _mn            # zsh completion
├── lang/
│   ├── fr.sh          # French language
│   ├── en.sh          # English language
│   └── index          # List of available languages
├── data/
│   ├── connexions.dat
│   ├── repos.dat
│   ├── aliases.dat
│   └── functions.dat
└── docs/              # Internal Markdown documentation
```

## Data format {#format}

All the data is stored in `.dat` files with `:::` as the separator. The files are sorted alphabetically and can be edited manually.

**connexions.dat**

```
name:::via:::target:::user:::aliases:::ip:::desc
prod:::ssh:::prod-web-01:::deploy:::web,p1:::192.0.2.10:::Production server
lab:::xe:::lab.example.com::::::lb:::198.51.100.42:::Lab host reached through the xe bastion
```

| Field     | Role                                                                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`    | Entry key, displayed in the NAME column                                                                                                                                    |
| `via`     | Command actually run. Empty or `ssh`: native ssh; otherwise a verb (`xe`) or a template (`telnet {host} 23`). Variables: `{host}` `{ip}` `{name}` `{user}` `{user@}`       |
| `target`  | Exact argument passed to `ssh` or to the verb. The best choice is the name of the `Host` block in `~/.ssh/config`: ssh compares the string as is, never a resolved address |
| `user`    | Default user. Empty: `ssh_config` or the remote wrapper decides                                                                                                            |
| `aliases` | Comma-separated. The shortest of the name and the aliases becomes the displayed badge                                                                                      |
| `ip`      | Informational cache, never used to connect                                                                                                                                 |
| `desc`    | Free text                                                                                                                                                                  |

This is the format of mn 1.2 and 1.3. Lines in the old format (`label:::user@host:::desc:::type:::password:::cmd`, version 1.1) are **not converted**: they are hidden from the menu, ignored by `mn co` and by completion, and mn shows a warning. Nothing is deleted. The password field no longer exists: mn never used it to connect. See [Migrating from 1.1](#migration).

**repos.dat**

```
name:::path:::description
myapp:::~/Projects/myapp:::Main application
api:::~/Projects/api:::REST API
```

**aliases.dat**

```
name:::command:::description
c:::clear:::Clear the terminal
ll:::ls -lah:::Detailed listing
```

**functions.dat**

```
name:::desc:::func_type
mkcd:::Create a folder and enter it:::shell
```

The script itself is not in the `.dat`: it lives in `~/.local/bin/<name>` (or `/usr/local/bin/<name>`). The `func_type` field is `shell` for a function sourced in the terminal (which can therefore `cd` or `exit`); when empty, it is a normal script run as a command.

### Migrating from 1.1 {#migration}

To carry over old `connexions.dat` lines, the simplest way is to fix them with `e` in the menu, or to convert them all at once:

| 1.1 field                 | 1.3 field                                                 |
| ------------------------- | --------------------------------------------------------- |
| `label`                   | `name`                                                    |
| `user@host`               | `user` and `target` (a bare `host` gives an empty user)   |
| `desc`                    | `desc`                                                    |
| type `ssh`                | `via` = `ssh`                                             |
| type `custom` and its cmd | `via` = that command (the host is passed to it as before) |
| `password`                | dropped                                                   |

```bash
cd ~/.config/mn/data
# Keep a copy of the old file (it still holds the old passwords)
cp connexions.dat connexions.dat.1.1-bak
awk -F':::' 'BEGIN { OFS = ":::" }
    /^#/ || NF < 2 { print; next }
    NF == 7        { print; next }
    {
        host = $2; user = ""
        if (i = index(host, "@")) { user = substr(host, 1, i - 1); host = substr(host, i + 1) }
        via = "ssh"
        if ($4 == "custom" && $6 != "") via = $6
        print $1, via, host, user, "", "", $3
    }' connexions.dat.1.1-bak > connexions.dat.new &&
    mv connexions.dat.new connexions.dat && chmod 600 connexions.dat
mn co -l
```

Names must start with a letter or a digit; `ip` and `aliases` stay empty, to be filled in with `e`. Delete `connexions.dat.1.1-bak` once the result has been checked. Lines that already have 7 fields are copied as is: the command can be run again.

## Customization {#customization}

### Change the default editor

Choose at installation, or via `mn config` → **Change editor**. Available presets: `vi`, `vim`, `nano`, `zed`, `code -n` or a custom command. The setting is saved in `~/.config/mn/.editor`.

### Change the repos folder {#repos-root}

Via `mn config` → **Change the repos folder** (the installer asks for it too). This is the root under which a _bare_ repo name is completed: with the root `~/code`, adding a repo `myapp` with an empty path saves `~/code/myapp`. An absolute or `~` path entered in the _Path_ field is always kept as is. By default the root is `~`. The setting is saved in `~/.config/mn/.repos`.

### Change the language

Via `mn config` → **Change language**. Available languages: **French** and **English**. The system is driven by the `lang/*.sh` files — new languages can be published and fetched via `mn update`.

### Change the CDN source

Via `mn config` → **[C]**, or by setting the `MN_CDN` variable. The setting is saved in `~/.config/mn/.cdn`. Default: `https://dropr.sylvain.sh/bash`. Used by `mn update` and `mn plugin install`.

### Change the colors

The colors are defined in `~/.config/mn/lib/core.sh`.

### Add internal documentation

Drop a Markdown file in `~/.config/mn/docs/` — it will automatically appear in the `docs` module.

## Plugins {#plugins}

The plugin manager lets you extend mn with third-party modules.

### Commands

```bash
mn plugin list                        # List installed plugins
mn plugin install <name>              # Install from the configured CDN
mn plugin install <name>@1.2          # Install a given version from the CDN
mn plugin install <name> <url|path>   # Install from a URL or a local file
mn plugin update <name>               # Update an installed plugin
mn plugin remove <name>               # Uninstall a plugin
mn plugin info <name>                 # Show a plugin's metadata
```

A plugin name only contains lowercase letters, digits, `_` and `-`. The version is `latest` (default), `1`, `1.2` or `1.2.3`, with a single `@`, and only for a plugin coming from the CDN: it cannot be combined with a URL or a path. `update` accepts the same `<name>[@version]`, whereas `remove` and `info` take the name alone. No official plugin is published for now: you install from a file or a URL.

### Structure

Each plugin is a Bash file installed in `~/.config/mn/plugins/<name>/mn.sh`. It is sourced when mn starts — if the required binary (`PLUGIN_<name>_REQUIRES`) is missing, the plugin is silently ignored.

To create a plugin, see the [developer guide](https://github.com/20syldev/mn/blob/main/PLUGINS.md) on GitHub.

## How it works {#internals}

mn stores all its data in `~/.config/mn/data/` as `.dat` files separated by `:::`, so it:

- Requires **no database** (flat text files)
- Automatically synchronizes aliases and functions into `~/.bash_aliases` and `~/.bash_functions`, only between two marker lines (see below)
- Reloads the Bash environment every time the menu is closed

Each module registers itself with metadata properties (`TYPE`, `MENU_LABEL`, `PRIORITY`) — the main menu is built dynamically by sorting the modules by priority. CLI routing is unified through `_route_module`, which lets plugins integrate without any extra configuration.

Plugins are sourced at startup and validated — a plugin whose required binary is missing is silently ignored.

### Shell files and generated block {#shell-files}

`~/.bash_aliases` and `~/.bash_functions` remain yours: mn only writes between two marker lines and keeps all the other lines as they are.

```bash
# >>> mn >>>
# Generated by mn. Changes inside this block are overwritten.
alias ll='ls -lah'
# <<< mn <<<
```

- The first time mn encounters a file without markers, it keeps a single copy next to it (`~/.bash_aliases.mn-bak`, `~/.bash_functions.mn-bak`) and only removes the lines generated by mn 1.1.x. Your own aliases and lines stay.
- A name that cannot be written safely is skipped and listed on screen rather than corrupting the file. Alias and repo names accept `..`, `...` and numeric names; a function name must also be a valid file name. `mn` is reserved.
- Do not edit the inside of the block: the next save regenerates it. Put your own lines above or below it.
- A command that mn sends back to the terminal (`c` in connections) goes through a private temporary file created by the `mn()` wrapper, never through a fixed path in `/tmp`.

## mn becomes tote {#tote}

mn is evolving into [tote](/en/help/linux/tote): the same domains (connections, repositories, aliases, functions), rewritten in Go. mn is still installable and works as before. It has been in maintenance mode since version 1.3.0: it only receives regression and security fixes, with no new features. If something that worked in a previous version stops working, or in case of a security issue, open an issue on the repository.

## Prerequisites {#prerequisites}

- `bash` (>= 4.1)
- `curl` (for the installation)
- Internet connection

## Troubleshooting {#troubleshooting}

### mn command not found

- Check that `/usr/local/bin` or `~/.local/bin` is in the `$PATH`
- Restart a terminal or source the shell configuration file

### Aliases do not reload

- Check that `~/.bash_aliases` is sourced in `~/.bashrc`
- Use CONFIG → Source all files from the menu
- The aliases and functions generated by mn are located between `# >>> mn >>>` and `# <<< mn <<<`: a manual change made inside this block is overwritten at the next save
- The single copy made at the first synchronization with mn 1.2.1 or later is kept in `~/.bash_aliases.mn-bak` and `~/.bash_functions.mn-bak`

### A connection does not appear

- A line in the old format (1.1, six fields) is hidden from the menu and from `mn co`: see [Migrating from 1.1](#migration)

### Data lost after an update

- The `.dat` files in `~/.config/mn/data/` are never modified by the installer
