---
description: "Terminal launcher for SSH connections, repositories, aliases and functions, successor to mn."
longDescription: "Successor to mn, rewritten in Go with Bubble Tea: a terminal launcher that brings together SSH connections, Git repositories, aliases and shell functions in a full-screen interface with a search palette, themes, declarative plugins that require consent, an English and French interface and updates verified by minisign signature. Version 1.0.0 is the first release; 1.1.0 adds an Ubuntu PPA and value suggestions in plugin forms, and 1.2.0 adds multi-line text fields and lists sorted by name."
---

## About {#about}

tote ("your terminal tools, in one bag") brings the everyday terminal tools together in a single interface: SSH connections, Git repositories, shell aliases and functions.
It is the successor to [mn](/en/project/mn), rewritten in **Go** with **Bubble Tea**, and the repository lives in the [totecli](https://github.com/totecli/tote) GitHub organization.

**Version 1.0.0** is the first release; **1.1.0**, released November 17, 2026, adds the Ubuntu PPA, value suggestions in plugin forms (`Ctrl+L`) and a palette that adapts to the terminal size, and **1.2.0**, released November 24, 2026, adds multi-line text fields in plugin forms, lists sorted by name and the opening of their list by `tote repos`, `tote alias` and `tote funcs`. What comes next is marked as planned in the README rather than promised: plugins that bundle their own program and running inserted lines at the shell level.

The [user guide](/en/help/linux/tote) covers installation, keys, the command line, plugins, configuration and carrying over the data from mn.

![tote's home screen, with the welcome frame, the counters and the menu](/images/projects/tote/home)

## From mn to tote {#from-mn}

tote keeps the four areas of mn and the same idea: finding a connection or a repository in a few keystrokes, without leaving the terminal. What changes:

- **a static Go binary** instead of a Bash program, for Linux and macOS (amd64 and arm64)
- **a full-screen interface** with filterable lists, a detail panel, a palette and the mouse
- **TOML files** with a schema, readable and editable by hand, written atomically, in place of lines separated by `:::`
- **rewritten plugins**, declarative throughout the 1.x line, and nothing runs until you have read the exact commands and agreed to them
- **signed updates**, verified before being installed

There is **no migration in the program**: tote never reads mn's configuration. A separate Bash script, `scripts/import.sh`, imports mn's data into tote by copying it, without changing anything in mn. It is provided in the repository only, runs as a dry run unless you pass it `--apply`, and requires bash 4 or later.

## Interface {#interface}

- **Home** — a welcome frame with the number of connections, repositories, aliases and functions, then the menu of sections (Connections, Repos, Aliases, Functions, Plugins, Settings), also reachable with `1` to `4` (and `5` when plugins are enabled), and `,` for settings
- **Filterable lists** — sorted by name, ignoring case, since 1.2 (the `ui.sort = "file"` setting gives the file's order, which is never rewritten), columns disappear from the right when the terminal shrinks, `/` filters while putting the names that start with the text first, and a panel shows the command that Enter would run (`ssh -l deploy -- staging.example.com`, the keepalive options being added only at launch) or the path of a repository, its Git branch appearing on the status line
- **Palette** — `Ctrl+K` searches all records and a few actions, with prefixes to narrow it down: `c ` connections, `r ` repositories, `a ` aliases, `d ` functions, `>` actions
- **Mouse** — hover, click, double click, wheel, and a click on a footer key triggers it; dragging selects and copies, and `ui.mouse` turns it all off
- **Themes** — `auto` (following the terminal background), `dark`, `light` or `mono`, with colors designed for each profile (truecolor, 256, 16 colors or none); `TOTE_COLOR` and `NO_COLOR` are respected, and `--ascii` replaces symbols with ASCII
- **Size adaptation** — below 70 columns or 20 rows, the welcome frame gives way to a one-line header, and the width can be capped at 120 or 160 columns
- **Languages** — English by default, French as a second language, chosen by `TOTE_LANG`, the `lang` setting, then the environment

![List of connections, with the exact SSH command shown before connecting](/images/projects/tote/connections)

![Command palette, opened with Ctrl+K, that searches the connections, repositories, aliases and functions](/images/projects/tote/palette)

## Shell integration {#shell}

A program can neither change the directory of the shell that launched it nor write to its prompt. tote does both with a small function loaded once (`eval "$(tote init bash)"` or `zsh`):

- **Enter on a repository** changes the shell's directory, **on an alias or a function** puts the command on the prompt, ready to run
- aliases become **real shell aliases**, `source`-type functions (the default) **real shell functions**, and each repository becomes an alias that goes there
- **completion** of commands, connection names and plugin identifiers works for bash and zsh
- changes made in the interface are reloaded without opening a new shell

The exchange file is private (mode 0600), created in `$XDG_RUNTIME_DIR`, otherwise `$TMPDIR`, otherwise `/tmp`, and a relative path returned for `cd` is made explicit (`./name`) so that `CDPATH` is never consulted.

## Command line {#cli}

Each area can also be used without the interface, which makes tote scriptable:

- `tote co` — list, open, add or remove connections (`tote co db-primary` connects directly and a unique prefix is enough; `tote co add --via` records the command run in place of `ssh` for that connection, for example a hop through a bastion)
- `tote repos`, `tote alias`, `tote funcs` — the same for repositories, aliases and functions; since 1.2, with no argument in a terminal, they open their list in the interface like `tote co`, and their tables follow the sort by name, whereas `--format tsv` and `--json` keep the file's order
- `--format table|tsv|json` — each list can also be output as TSV or JSON, each document of which starts with `"schema": 1` and only ever gains fields
- `tote doctor` — more than twenty checks (version, `PATH`, files, name conflicts, shell integration, `ssh` and `git`, colors, clipboard, tmux…), almost every warning giving its fix; `--reset` restores a broken terminal
- `tote update` — looks for a new version and installs it after verifying its signature; `--check` is for use in a script (code `10` when an update exists)
- `tote uninstall` — removes tote while keeping the data, except with `--purge`, and `--dry-run` shows the plan without deleting anything

![Output of tote doctor, with its checks and the suggested fix for each warning](/images/projects/tote/doctor)

The exit codes are documented and kept compatible throughout the 1.x line. `ssh` is always launched in the form `ssh -l user -- target`, so a target or a user starting with `-` is never read as an option.

## Plugins {#plugins}

A plugin adds commands to the palette and actions to the rows of a list. In the 1.x line, it is **declarative**: a folder with a `plugin.toml`, with no code of its own. The manifest lists the programs to run (for example `git`, `curl` or `gft`), their arguments and the form to fill in first. tote builds each command line itself, one argument per item, and never goes through a shell.

- **Consent first** — before installation, tote shows each command in full and what the plugin declares (programs, files, network, variables, terminal), distinguishing what tote enforces from what is only declared
- **Integrity** — a plugin whose files changed after consent is refused, and a release is installed with the SHA-256 published by its author
- **No sandbox** — the listed programs run with the user's rights, and tote enforces only the execution and environment permissions; the others are declared, and text coming from a plugin has its control characters stripped before display
- **Value suggestions** — since 1.1, a text field in a plugin form can offer values: the program that lists them is run only with `Ctrl+L`, its command is shown at consent and you can always type a value by hand
- **Multi-line fields** — since 1.2, a text field can be a box of 2 to 8 lines where `Enter` starts a new line and `Ctrl+S` submits the form; the lines reach the program in a single argument, a plugin that uses one requires tote 1.2 (1.1 lists it as incompatible) and an update that makes a field multi-line asks for consent again
- **Immediate disabling** — `tote plugin disable` is enough, and `--no-plugins` turns everything off for one run
- **gft** — the plugin bundled in the binary relies on [gft](/en/project/gft) and adds, on a registered repository, stash management (list, show, delete), then the display of the latest release, its assets and its notes when the repository has a GitHub remote; the copy bundled with 1.2 remains plugin 1.0.0, plugin 1.1.0 comes from its own repository and updating from the bundled copy asks for consent again

![Consent screen before installing the gft plugin: origin, checksum, exact commands and what the plugin will be able to do](/images/projects/tote/consent)

## Installation and signed updates {#install}

- **Install script** — it downloads the archive for the system from GitHub Releases, compares its SHA-256 to the signed checksum file, verifies the minisign signature when a verifier is available, installs into `~/.local/bin` and writes an install receipt, without ever using `sudo` or changing startup files; on Ubuntu, it first points to the PPA and, on a terminal, asks whether it should do the installation itself; it is served by [Dropr](/en/project/dropr), the personal CDN
- **Ubuntu PPA** — since 1.1.0, `sudo add-apt-repository ppa:totecli/tote && sudo apt install tote` for Ubuntu 22.04, 24.04 and 26.04 on amd64 and arm64 (Linux Mint 22 uses the 24.04 packages), then `sudo apt update && sudo apt upgrade tote`; stable versions only, and no apt repository for Debian, where the `.deb` is used
- **Archives and `.deb` package** — archives for Linux and macOS and a `.deb` package for Linux, on amd64 and arm64, with the checksum file and its signature
- **`go install`** — with Go 1.26 or later
- **Keys** — releases are signed with minisign, a current key and a next key kept offline, both published in the README
- **Update** — `tote update` reads the repository's releases, verifies the signature of the checksum file with the key built into the binary, compares the archive's checksum, checks that the new binary reports the right version and replaces the running binary atomically; the signed comment carries the project, the version, the channel and the timestamp, and the install receipt is used to refuse a downgrade

A tote installed by a package manager, the PPA included, never updates or uninstalls itself: the command to run (`sudo apt update && sudo apt upgrade tote`, `sudo apt remove tote`) is displayed instead. In the background, a check happens at most once a day and installs nothing.

## Tech stack {#tech}

tote is written in **Go**, with **Bubble Tea v2**, **Lip Gloss v2** and a few **Bubbles** packages for the interface, and `colorprofile` to detect the terminal's colors.
Data is stored in **TOML**, and `golang.org/x/crypto` (BLAKE2b) is used in verifying the minisign signatures of updates.

The repository has more than 2,000 tests and 20 fuzzing targets (scenarios, injection, hardening, regressions, reference outputs in English and French), a `golangci-lint` check, and GitHub Actions workflows for continuous integration and the commit format.
Publishing goes through GoReleaser in a GitHub environment that the maintainer must approve, with actions pinned to a commit, and the documentation includes a compatibility contract for the 1.x line, the JSON schema of plugin manifests and a security statement.
Only eight direct modules make up the project, and the interface ones stay confined to `internal/ui`.
The project is released under the **MIT** license.
