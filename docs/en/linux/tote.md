---
title: "tote terminal launcher"
description: "Terminal launcher for SSH connections, Git repositories, aliases and shell functions, with a full-screen interface, a palette, consent-gated plugins and signed updates."
---

> **Documented version: tote 1.2.0.** tote is the successor of [mn](/en/help/linux/mn): the same domains (connections, repositories, aliases, functions), rewritten in Go. The two tools coexist; mn is still installable and works as before. See [Importing your data from mn](#from-mn).

## Installation {#install}

| Channel      | Notes                                                                       |
| ------------ | --------------------------------------------------------------------------- |
| Script       | Installs into `~/.local/bin`, without `sudo` (see below)                    |
| Ubuntu PPA   | `ppa:totecli/tote`, new in 1.1.0, updated by `apt`                          |
| `.deb`       | Attached to every GitHub release, no `apt` source                           |
| Archives     | `tote_<version>_<os>_<arch>.tar.gz` for Linux and macOS, in amd64 and arm64 |
| `go install` | Requires Go 1.26 or newer                                                   |
| From source  | In a clone of the repository, with `make build`                             |

### Via curl (recommended) {#curl}

```bash
curl -fsSL https://dropr.sylvain.sh/bash/tote@latest/install.sh | sh
```

For a specific version:

```bash
curl -fsSL https://dropr.sylvain.sh/bash/tote@latest/install.sh | sh -s -- 1.2.0
```

The script downloads the archive for your system from GitHub Releases, compares its SHA-256 with the signed checksums file, verifies the minisign signature when a verifier is available (`minisign`, otherwise OpenSSL 3), installs tote into `~/.local/bin` and writes an install receipt. It never uses `sudo` and never modifies your startup files: the [shell integration](#shell) is yours to add.

On Ubuntu, for a stable version, the script first mentions that the PPA exists and, on a terminal, asks whether it should install tote itself (answering `n` installs nothing). `TOTE_INSTALL_YES=1` skips the question. If tote is already installed by `apt`, the script says so and stops: remove the package first (`sudo apt remove tote`) or pass `TOTE_INSTALL_FORCE=1`.

### Via apt (Ubuntu) {#apt}

From the [Launchpad PPA](https://launchpad.net/~totecli/+archive/ubuntu/tote), for Ubuntu 22.04, 24.04 and 26.04 in amd64 and arm64 (Linux Mint 22 uses the 24.04 packages):

```bash
sudo add-apt-repository ppa:totecli/tote
sudo apt install tote
```

It then updates like any other package:

```bash
sudo apt update && sudo apt upgrade tote
```

The PPA only receives stable versions, never betas. There is no `apt` repository for Debian: use the `.deb`.

### .deb package {#deb}

The `tote_<version>_linux_<arch>.deb` file is attached to every [GitHub release](https://github.com/totecli/tote/releases/latest). It is not tied to any `apt` source and tote never updates itself: to update, download the new file and run the installation again.

```bash
sudo apt install ./tote_<version>_linux_<arch>.deb
```

### Via go install {#go}

```bash
go install github.com/totecli/tote/cmd/tote@latest
```

### From source {#source}

```bash
git clone https://github.com/totecli/tote.git && cd tote
make build VERSION=1.2.0-local        # writes bin/tote
```

A tote built from source or installed with `go install` has no release key: `tote update` refuses to install anything (`tote update --check` still looks for a release and, in Go's bin folder, prints the `go install` command) and [`tote doctor`](#doctor) warns. This is normal.

### Verifying a download {#verify}

Every release ships `tote_<version>_checksums.txt` and its minisign signature. The public release keys are a current key and a next key kept offline:

```bash
# current: RWTTj50yYWk72oCPtVJZ8hrpENxKKpQHDtQl3l1JkOxauemhwepIFON3
# next (kept offline): RWS7eI0zAwZGD3nDouKjNMVgt3opeJ9Lf3K3RNRKeNYIV1Hm9L0UirQT
sha256sum -c tote_1.2.0_checksums.txt --ignore-missing      # macOS: shasum -a 256 -c
minisign -V -H -P <public key> -m tote_1.2.0_checksums.txt  # reads the .minisig next to it
```

## Shell integration {#shell}

A program can neither change the directory of the shell that launched it nor write to its prompt. tote does it with a small function loaded once.

For bash, add this line to `~/.bashrc`:

```bash
eval "$(tote init bash)"
```

For zsh, add this one to `~/.zshrc`:

```bash
eval "$(tote init zsh)"
```

`tote init <bash|zsh>` prints the code and writes nothing. It provides:

- **A `tote` function** wrapping the binary. It hands the binary a private temporary file (`TOTE_HANDOFF`), then does what the binary left in it: `cd` to a repository, put a command on the prompt (`read -e -i` in bash, `print -z` in zsh), reload the definitions or quit. This is why Enter on a repository changes your directory.
- **Your aliases and functions** as real shell aliases and functions. Every repository also becomes an alias that runs `tote repo open <name>`: typing its name takes you there.
- **The `bin` folder** of the data directory added to your `PATH`.
- **Completion** of commands, connection names, plugin identifiers and the main options, for bash and for zsh (when `compinit` is loaded).
- **A reload** after every change made in the interface: new aliases work without opening a new shell.

`tote init <shell> --defs` only prints the definitions (aliases, functions, the `PATH` line and completion), which is what the reload runs. Without the integration, the program works but `cd` is impossible: `tote repos open` then only prints the path. `tote doctor` tells you whether the line is in place.

The names the shell or tote need (`tote`, `source`, `eval`, keywords...) are refused for a record. To also define a function named `mn`, see the `shell.compat_mn` setting in the [configuration](#config).

The handoff file is created in `$XDG_RUNTIME_DIR`, otherwise `$TMPDIR`, otherwise `/tmp`. If none is usable, the function says so once and runs the binary without `cd` or a command on the prompt. A relative path returned for `cd` is made explicit (`./name`) so that `CDPATH` is never consulted.

## The four domains {#records}

tote keeps four kinds of records, each in a readable TOML file:

| Kind         | What Enter does in the interface                                  |
| ------------ | ----------------------------------------------------------------- |
| Connections  | Opens an `ssh` session, possibly through a `via` command (a jump) |
| Repositories | Changes your shell's directory to the repository                  |
| Aliases      | Puts the command on the prompt, ready to run                      |
| Functions    | Puts the function name on the prompt, ready to run                |

A name is unique among aliases, repositories and functions, since each one becomes a word of your shell.

## Interface {#usage}

`tote` with no argument, in a terminal, opens the full-screen interface; in a pipe or a script, it prints the help. `tote co`, `tote repos`, `tote alias` and `tote funcs` with no argument open it on the matching list (since 1.2 for the last three), and `tote config` on the settings. The `--ascii` option replaces symbols with ASCII.

The home screen is a welcome frame with the number of records of each kind and a menu: Connections, Repositories, Aliases, Functions, Plugins, Settings. A list shows one kind, sorted by name ignoring case (since 1.2, see `ui.sort`), in columns that disappear from the right as the terminal shrinks, with a filter line and a panel showing the exact command Enter would run (or the path of a repository and its Git branch). The palette searches all records from anywhere, settings are changed in place and saved immediately, the Plugins screen lists installed and bundled plugins with their state, and `?` lists every key that applies.

### Keys {#keys}

| Key                                        | Where                          | Action                                                                                                     |
| ------------------------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `1` to `4`, and `5` if plugins are enabled | Home                           | Open the kind or Plugins, in menu order. Settings have no digit: use `,`                                   |
| `↑` `↓` `k` `j`                            | Everywhere                     | Move. `h` and `l` (or `←` and `→`) switch kind in a list                                                   |
| `Enter`                                    | Lists                          | Use the record: connect, go to the repository, put the command on the prompt                               |
| `/`                                        | Lists                          | Filter: names and aliases that start with the text come first. `Enter` applies the filter; `Esc` clears it |
| `n` `e` `d` `v` `C`                        | Lists                          | New, edit, delete (after confirmation), details, copy. On the Plugins screen, `d` removes                  |
| `v`                                        | Settings                       | Full description, values and note of the selected setting (the panel under the rows truncates long texts)  |
| `u` `U` `c`                                | Connections                    | Next user, choose a user, put the `ssh` command on the prompt                                              |
| `o`                                        | Repositories                   | Open the repository in the editor                                                                          |
| `Tab`                                      | Repositories, Plugins          | Action menu of the row (Repositories: the actions added by plugins)                                        |
| `Ctrl+K`                                   | Everywhere                     | Command palette                                                                                            |
| `,`                                        | Everywhere                     | Settings                                                                                                   |
| `?` `F1`                                   | Everywhere                     | Help                                                                                                       |
| `Ctrl+R`                                   | Home, lists, Settings, Plugins | Reload the files from disk                                                                                 |
| `u` `U`                                    | Home, Settings                 | Show the update notice, check for an update now                                                            |
| `Space`                                    | Plugins                        | Enable or disable the plugin                                                                               |
| `a` `s` `i` `d` `c`                        | Plugins                        | Allow (consent), settings, install, remove, check                                                          |
| `Ctrl+L`                                   | Text field with suggestions    | Plugin forms (since 1.1): list the values suggested by the plugin's program, then pick one                 |
| `Enter` `Ctrl+S`                           | Multi-line text field          | Plugin forms (since 1.2): `Enter` starts a new line, `Ctrl+S` submits the form                             |
| `Esc`                                      | Everywhere                     | Go back, close a window                                                                                    |
| `q`                                        | Everywhere                     | Quit (not while typing in a field)                                                                         |
| `Ctrl+C`                                   | Everywhere                     | Go back, never quits at once (twice on the home screen to quit)                                            |
| `Ctrl+D` `Ctrl+Z`                          | Everywhere                     | Quit, suspend                                                                                              |

In forms, `Tab` moves to the next field, `Ctrl+S` saves and `Esc` cancels. On the connections list, `Enter` after a filter puts the cursor on the row whose name or alias is exactly the typed text, and a second `Enter` uses the record.

On a plugin form field that offers suggestions (`choices_from`, since 1.1), `Ctrl+L` runs the program that lists them: nothing starts before this key, you can always type a value instead, and `Esc` stops the listing while keeping the form. A loading box shows the command that was run and the elapsed seconds.

A multi-line text field (`multiline`, since 1.2) is displayed as a box: `Enter` starts a new line there, `Tab` always moves to the next field and `Ctrl+S` submits the form.

### Mouse {#mouse}

Hovering highlights, a click selects, a double click opens, the wheel scrolls and a click on a footer key triggers it. Dragging selects text and copies it on release; `Shift`+drag (`Option`+drag in iTerm2) lets the terminal select instead. The `ui.mouse` setting turns it all off.

### Themes, size and language {#looks}

- **Theme** — `auto` (follows the terminal background), `dark` (for a dark terminal), `light` (for a light terminal) or `mono`. tote paints no background: a theme set against the terminal can be unreadable, and the Settings screen flags it when the terminal has reported its background (`d` goes back to `auto`).
- **Colors** — detected (truecolor, 256, 16 or none); `TOTE_COLOR` and `NO_COLOR` are honored.
- **Welcome** — `box`, `compact` or `off`. Below 70 columns or 20 lines, the frame is replaced by a one-line header, and the width can be capped at 120 or 160 columns.
- **Language** — English by default, French as a second language, chosen by `TOTE_LANG`, then the `lang` setting, then `LC_ALL`, `LC_MESSAGES` and `LANG`.

## Palette {#palette}

`Ctrl+K` opens the palette from any screen. It searches all records and a few actions. Prefixes narrow it down:

| Prefix | Searches in  |
| ------ | ------------ |
| `c `   | Connections  |
| `r `   | Repositories |
| `a `   | Aliases      |
| `d `   | Functions    |
| `>`    | Actions      |

Plugins add their commands to it, reachable with `>` (see [Plugins](#plugins)). The palette and the choice lists grow with a wide or tall terminal, up to about 60% of its size, so that long names and commands are truncated less.

## Command line {#cli}

Every domain can also be used without the interface. `tote help` lists the commands and `tote help <command>` prints the usage. Commands that list records print a table in a terminal and tab-separated lines in a pipe; `--format table|tsv|json` chooses, and `--json` is equivalent to `--format json`. Since 1.2, the table follows `ui.sort` (by name, unless the setting is `"file"`), while `--format tsv` and `--format json` always keep the file order. TSV columns are positional and a later version only adds columns at the end; every JSON document starts with `"schema": 1` and only ever gains fields.

The commands are `co` (also `connections`), `alias` (`a`), `repos` (`repo`, `r`), `funcs` (`f`), `plugin` (`plugins`), `config`, `doctor`, `update`, `uninstall`, `init`, `version` and `help`. `--no-plugins`, placed before the command, turns off all plugins for one run (like `TOTE_NO_PLUGINS=1`).

### Connections: co {#co}

```bash
tote co -l [--format table|tsv|json | --json]
tote co <name|alias> [user]
tote co add <name> --target <host> [--via <command>] [--user <user>] [--alias <a,b>] [--ip <ip>] [--desc <text>]
tote co rm <name> [--yes]
```

`tote co <name>` replaces tote with `ssh`. A unique prefix of a name or alias is enough once it has `connect.prefix_min` characters (2 by default), and a second argument changes the login user.

`ssh` is always run as `ssh -l user -- target`: a target or user that starts with `-` is never read as an option. A plain `ssh` receives keepalive options, unless your ssh configuration defines its own.

`--via` is a command that can use `{user@}`, `{user}`, `{host}`, `{ip}` and `{name}`; empty, it is equivalent to a plain `ssh`. It is split on spaces and run without a shell: quotes are not interpreted (and are refused), so put options like `ProxyCommand` in `~/.ssh/config`. Its first word is a command name looked up in the `PATH`: an absolute path (`/usr/bin/ssh`) or `./ssh` is refused. `tote doctor` warns when that program cannot be found.

```bash
tote co add jump --target 10.0.0.5 --desc "behind the bastion" \
    --via 'ssh -t admin@jump.example.org {user@}{host}'
tote co add web --target host1.example.org --user admin --alias w,www
tote co web deploy      # same connection, other login user
```

### Aliases: alias {#alias}

```bash
tote alias [list] [--format table|tsv|json | --json]
tote alias add <name> [--desc <text>] <command>
tote alias rm <name> [--yes]
```

```bash
tote alias add ll --desc "long listing" "ls -la"
```

### Repositories: repos {#repos}

```bash
tote repos [list] [--format table|tsv|json | --json]
tote repos open <name>
tote repos add <name> <path> [--desc <text>]
tote repos rm <name> [--yes]
```

A `<path>` is absolute or starts with `~/`; a relative path like `work/app` is looked up under `repos_root` and used if that folder exists there. `tote repos open` changes the directory (with the shell integration) or prints the path. In the interface, `o` opens the repository in `editor` (otherwise `$VISUAL`, `$EDITOR`, `vim`) and `repos.after_open` decides what happens next: `return` to the list, `quit` or `cd`.

```bash
tote repos add app ~/work/app --desc "main application"
```

### Functions: funcs {#funcs}

```bash
tote funcs [list] [--format table|tsv|json | --json]
tote funcs add <name> --script <path> [--kind exec|source] [--desc <text>] [--managed]
tote funcs rm <name> [--yes]
```

`--kind source` (the default) defines a shell function that runs the script with `source`, so it can modify your shell. `--kind exec` only reserves the name: tote lists it and defines nothing, the program itself living in the `bin` folder of the data directory or in the `PATH`. `add` does not check that the script exists; `tote doctor` warns about a `source` function whose script is missing. A function name can contain `-`, but bash in POSIX mode (`bash --posix`, `sh` linked to bash) refuses it: use only letters, digits and `_` then. `--managed` records that the script belongs to tote; the flag is kept and displayed, but nothing deletes or moves the file.

```bash
tote funcs add deploy --script ~/scripts/deploy.sh --desc "push to production"
```

### The other commands {#others}

```bash
tote config                       # opens the settings on a terminal
tote config path                  # the directory of config.toml and the record files
tote doctor [--json]              # checks, with a fix for each warning
tote doctor --reset               # restores a broken terminal, nothing else
tote update [--check] [--json] [--beta] [--force]
tote uninstall [--yes] [--shell] [--purge] [--dry-run]
tote init <bash|zsh> [--defs]
tote version [--json]
tote help [command]
```

### Exit codes {#exit-codes}

Exit codes are documented and keep their meaning throughout the 1.x line; a script compares them rather than reading the messages.

| Code  | Meaning                                                                        |
| ----- | ------------------------------------------------------------------------------ |
| `0`   | Done                                                                           |
| `1`   | Failure                                                                        |
| `2`   | Usage, or a flag is required                                                   |
| `3`   | Authentication required                                                        |
| `4`   | Refused (state, policy, different `--grant`)                                   |
| `5`   | Integrity (checksum, archive, tree)                                            |
| `10`  | `tote update --check`: a release is available                                  |
| `127` | A program could not be started                                                 |
| `130` | Interrupted (`Ctrl+C` or SIGTERM, also during a download; nothing is modified) |

Codes 6 to 9 and 11 and above are reserved for later versions. `tote co <name>` replaces tote with the connection command: its code is then the command's code.

## Plugins {#plugins}

A plugin adds commands to the palette and actions to the rows of a list. In the 1.x line, a plugin is **declarative**: a folder with a `plugin.toml` and optional translations, with no code of its own. The manifest lists the programs to run (`git`, `curl`, `gft`...), their arguments and the form to fill in first. tote builds each command line itself, one argument per element, and never goes through a shell. A plugin that ships its own program is reserved for a later version: a manifest that asks for it is refused and `tote plugin run` does not exist in 1.x.

### Consent {#consent}

Before a plugin is installed, or when an update asks for more, tote shows every command in full and what the plugin declares (programs, files, network, environment variables, terminal), distinguishing what tote **enforces** from what is only **declared**. Nothing runs before your agreement, a plugin whose files changed after the agreement is refused, and any plugin can be turned off with one command. The programs a plugin names always run with your permissions: read the list. There is no sandbox.

Since 1.1, a plugin can also suggest values for a text field with a program that you start with `Ctrl+L`; its command line is shown at consent and an update that adds one asks for agreement again.

Since 1.2, a text field can also span several lines (`multiline = true`, from 2 to 8 displayed lines, 4 by default), for the body of a reminder, a note or a message. The lines reach the program as typed, separated by newlines (visible as `\n` in the displayed command and in `plugin check --argv`), and only in an argument of `run`. A plugin that uses one declares `requires_features = ["field.multiline"]` and `tote = ">=1.2.0, <2"`: tote 1.1 lists it as incompatible, and an update that makes a field multiline asks for agreement again.

### The gft plugin {#gft}

The plugin shipped with tote is **gft**. It is embedded in the binary, listed as `available` until it is installed, and requires the [gft](/en/help/linux/gft) program (GitHub releases and Git stashes). On a registered repository that has a GitHub remote (`Tab` on the row), it adds:

- show the latest release, its assets and its notes
- list, show or delete a stash, or delete them all (with confirmation)

In the palette (`>`), it adds: show a GitHub release, open its page, download an asset and install a release's binary.

The copy shipped with tote 1.2 is still the gft plugin 1.0.0; plugin version 1.1.0 comes from its own repository, and updating from the shipped copy asks for agreement again.

To read it before changing anything:

```bash
tote plugin                           # list: gft is "available"
tote plugin install gft --dry-run     # read what it asks for
tote plugin check gft                 # the commands it would run, and any problem
```

The gft consent screen looks like this (excerpt):

```
Install the gft plugin 1.0.0?

Origin: shipped with tote
Checksum: sha256 f56d20b069f5, covered by the signature of this tote version
No code of its own: tote only runs the programs listed below.

Commands it will run:
  $ get command: gft '{slug}' '{tag?}' --get '{pattern}' '{verify?}'
  $ install command: gft '{slug}' '{tag?}' --install
  $ stash-list item action: gft stash list
  ...

This plugin will be able to:
  ! take control of the terminal during some actions [enforced]
  - run the gft program [enforced]
  - contact api.github.com (declared; tote cannot block it) [declared]
  ! read the GITHUB_TOKEN environment variable (may contain a secret) [enforced]
  ...
    enforced: tote itself refuses everything else
    declared only: the plugin announces it, tote cannot enforce it
```

Then, one step at a time:

```bash
tote plugin install gft               # asks on the terminal
tote plugin disable gft               # settings and consent are kept
tote plugin remove gft --purge        # also delete its settings and data
```

`remove` also forgets the `enabled = false` of a plugin you had turned off, so a later installation starts enabled; `--purge` adds the settings, state, cache and data.

### Other sources and no terminal {#plugin-sources}

From another source, with the checksum its author published:

```bash
tote plugin install example/demo@1.0.0 --sha256 <64 hex digits>
```

A release is a `github.com` release URL or `owner/repo@tag` and requires the SHA-256 published by its author; a folder on your machine (`./my-plugin`) is not verified at all. Without a terminal, consent is a token: `--dry-run` prints the `--grant` value to pass to `install`, which fails if the plugin asks for anything else.

### Commands and states {#plugin-commands}

```bash
tote plugin [list] [--format table|tsv|json | --json]
tote plugin info <id> [--json]
tote plugin install <source> [--sha256 <hex>] [--grant <token>] [--dry-run] [--force] [--json]
tote plugin update <id> [<source>] [--sha256 <hex>] [--grant <token>] [--dry-run] [--force] [--json]
tote plugin enable <id> [--grant <token>] [--json]
tote plugin disable <id> [--json]
tote plugin remove <id> [--yes] [--purge] [--json]
tote plugin check [<id|dir|archive>] [--strict] [--official] [--argv [--set <field=value>] [--repo <name>]] [--json]
```

The states are `enabled`, `disabled`, `needs-consent`, `missing-dependency`, `incompatible`, `broken`, `quarantined` and `available`. Quarantine turns a plugin off after failures; a declarative plugin never counts any, so it does not happen yet, and `tote plugin enable` lifts it.

To write a plugin, see the [authoring guide](https://github.com/totecli/tote/blob/v1.2.0/docs/plugins/AUTHORING.md) and the [API 1 reference](https://github.com/totecli/tote/blob/v1.2.0/docs/plugins/API1.md).

## Signed updates {#update}

```bash
tote update              # look for a new release and install it
tote update --check      # only look: exit 0 when up to date, 10 when a release is available
```

`tote update` reads the `totecli/tote` releases over https, downloads the archive for your system, compares it with the checksums file, verifies that file's minisign signature with the release keys built into the binary, checks that the new binary reports the right version and replaces the running binary atomically. A signature that does not verify is always an error.

- Versions follow SemVer; the stable channel is the default, and pre-releases (`1.1.0-beta.1`) are only offered with `--beta`. `--force` installs even an older or identical release.
- An **install receipt** (`install.json`, in the state folder) records how tote was installed, the version, the channel and the release's signed timestamp; it is used to refuse a downgrade.
- With `--json`, an error is an object `{"schema": 1, "ok": false, "status": "error", "error": {"code", "message", "exit"}}` on standard output, where `code` is `offline`, `rate_limited`, `no_release`, `bad_signature`, `unknown_key`, `bad_checksum`, `bad_key`, `interrupted`, `usage`...

A tote installed by a package manager (`apt`, Homebrew, `go install`) never updates or uninstalls itself: the command to run is printed instead.

```
$ tote update --check
tote is managed by apt, so it does not update itself; to update it, run: sudo apt update && sudo apt upgrade tote
```

With the `update.check` setting enabled, tote looks for a release in the background at most once a day, and `u` on the home screen shows the notice; nothing is installed without `tote update`.

## Diagnostics {#doctor}

```bash
tote doctor
```

`tote doctor` runs more than twenty checks: version, install receipt, `PATH`, folders and files, name conflicts, shell integration, `ssh` and `git`, `TERM`, locale, colors, mouse, clipboard, size, tmux and update key. Each line is `OK`, `WARN` (`ALERTE` in French) or `FAIL` (`ÉCHEC` in French), and almost every warning prints its fix:

```
OK    ssh               ssh: /usr/bin/ssh
OK    git               git: /usr/bin/git
WARN  shell             ~/.bashrc:156 loads tote, but this shell did not run it, or tote was started with command
                        fix: open a new terminal, or run: exec bash, and type tote doctor without command
```

The exit code is `0` when no check failed and `1` otherwise; warnings do not change it. `tote doctor --json` produces the same result as JSON (`"schema": 1`, a summary and the list of checks).

If a program left your terminal in a bad state (no echo, stray characters after a crash), run `tote doctor --reset`: it restores the terminal and does nothing else, and requires a terminal on standard output.

## Configuration and data {#config}

Folders follow the XDG rules; a `TOTE_*_DIR` variable replaces one and must be absolute.

| Role                                            | Variable          | Then                    | Default               |
| ----------------------------------------------- | ----------------- | ----------------------- | --------------------- |
| Configuration: records and settings             | `TOTE_CONFIG_DIR` | `$XDG_CONFIG_HOME/tote` | `~/.config/tote`      |
| Data: plugins, `bin` folder added to the `PATH` | `TOTE_DATA_DIR`   | `$XDG_DATA_HOME/tote`   | `~/.local/share/tote` |
| State: install receipt, plugin lock             | `TOTE_STATE_DIR`  | `$XDG_STATE_HOME/tote`  | `~/.local/state/tote` |
| Cache: update check, plugin caches              | `TOTE_CACHE_DIR`  | `$XDG_CACHE_HOME/tote`  | `~/.cache/tote`       |

`tote config path` prints the configuration folder.

### Files {#config-files}

The configuration folder contains `config.toml` (the settings), `connections.toml`, `repos.toml`, `aliases.toml`, `funcs.toml` and `plugins/<id>.toml` (a plugin's settings). Every file written by tote starts with `schema = 1`, is plain text and can be edited by hand as long as tote is not writing; a `.lock` file next to it serializes writes. A record is a `[[connection]]` table (or `[[repo]]`, `[[alias]]`, `[[func]]`):

```toml
schema = 1

[[connection]]
name = "web"
target = "host1.example.org"
user = "admin"
aliases = ["w", "www"]
desc = "Web host"
```

A record file that cannot be read, or that carries another schema, becomes read-only; `tote doctor` reports the line and column. `config.toml` is more tolerant: an unknown key or an invalid value is reported on standard error with its line and the default value applies; only a syntax error or a schema other than 1 sets the whole file aside. Formats stay compatible throughout the 1.x line.

### Settings {#settings}

`config.toml` with every setting at its default value (everything is optional):

```toml
schema = 1
lang = ""                   # "en", "fr", or empty to follow the environment
editor = ""                 # empty: $VISUAL, then $EDITOR, then vim
repos_root = ""             # folder offered for a new repository, base of relative paths
[connect]
prefix_min = 2              # characters needed before a prefix connects
after_disconnect = "menu"   # "menu" or "exit"
keepalive = true
[repos]
after_open = "return"       # "return", "quit" or "cd"
[shell]
compat_mn = false           # also define a function named mn
extra_names = []            # more function names to expose
[update]
check = true                # look for a release in the background, at most once a day
[ui]
sort = "name"               # "name" (by name, ignoring case) or "file": how lists are shown
theme = "auto"              # "auto", "dark", "light" or "mono"
welcome = "box"             # "box", "compact" or "off"
compact = "auto"            # "auto", "always" or "never"
width = "auto"              # "auto", "120" or "160": caps the page at that many columns
mouse = true
```

### Environment variables {#env}

| Variable                                                               | Effect                                                                                                                             |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `TOTE_CONFIG_DIR`, `TOTE_DATA_DIR`, `TOTE_STATE_DIR`, `TOTE_CACHE_DIR` | Replace the folders                                                                                                                |
| `TOTE_LANG`                                                            | Interface language (`en` or `fr`), before the `lang` setting                                                                       |
| `TOTE_COLOR`                                                           | `truecolor`, `256`, `16`, `none` (also `never`, `off`), `always` or `auto`                                                         |
| `NO_COLOR`                                                             | Any non-empty value turns colors off; `TOTE_COLOR` wins                                                                            |
| `TOTE_NO_PLUGINS`                                                      | Any value other than empty, `0`, `false`, `no` or `off` turns all plugins off for the run                                          |
| `TOTE_PLUGIN_<ID>_<SETTING>`                                           | Value of a plugin setting (each hyphen in the identifier becomes two underscores: `my-tool` and `x` give `TOTE_PLUGIN_MY__TOOL_X`) |
| `TOTE_UPDATE_BASE`, `TOTE_UPDATE_PUBKEY`                               | Read releases from a mirror (`https://` or `file://`); for tests                                                                   |

`TOTE_HANDOFF` and `TOTE_SHELL` are set by the shell function and are not meant to be set by hand.

## Uninstalling {#uninstall}

```bash
tote uninstall --dry-run     # print the plan and remove nothing
tote uninstall               # remove the program, keep your data
```

`tote uninstall` removes the program and keeps your data. `--purge` also deletes the data, that is the record files, `config.toml`, the plugins with their consent and settings, the plugin lock, the install receipt and the update cache, and nothing else (a folder of yours, or a backup next to the files, stays). `--shell` also removes the line that loads tote from your startup files, `--yes` skips the questions and `--dry-run` prints the plan without deleting anything.

Without `--shell`, the integration line is kept and the command says so. A tote installed by `apt` does not remove itself: `tote uninstall` prints `sudo apt remove tote`.

## Importing your data from mn {#from-mn}

The program has no import command: tote never reads mn's configuration. A separate Bash script (bash 4 or newer), `scripts/import.sh`, copies your data. It is in the repository only, not in the archives or packages: clone `https://github.com/totecli/tote.git`, or download `scripts/import.sh` at your version's tag (`https://raw.githubusercontent.com/totecli/tote/v1.2.0/scripts/import.sh`). It is a dry run until you pass `--apply`:

```bash
bash scripts/import.sh                  # dry run: shows what would be imported, writes nothing
bash scripts/import.sh --apply          # import for real
```

The dry run prints a count per kind and the detail of each line:

```
tote import from mn: dry run

  connections  read 1    import 1    same 0    conflict 0    skipped 0
  aliases      read 1    import 1    same 0    conflict 0    skipped 0
  repos        read 1    import 1    same 0    conflict 0    skipped 0
  funcs        read 0    import 0    same 0    conflict 0    skipped 0

  KIND   NAME                     STATUS    DETAIL
  co     web                      import    admin@host1.example.org
  alias  ll                       import    ls -lah
  repo   app                      import    ~/work/app

Dry run: nothing written. Use --apply to import 3 entries.
```

- **What is imported** — connections, aliases, repositories and functions. Language and editor files, the repositories root, plugins, documentation and files generated by mn are deliberately left aside. A function is referenced only by its script (`.local/bin/NAME`, otherwise `/usr/local/bin/NAME`), which is never moved, copied or managed.
- **Connection format** — the script reads the seven-field lines of mn 1.2 and later (`name:::via:::target:::user:::aliases:::ip:::desc`); older layouts are ignored.
- **Validation** — every value is checked with tote's rules. A record that fails is skipped with its reason, and the exit code is `1` if anything was skipped. Aliases, repositories and functions share a single namespace in tote: on a name conflict, the first one wins, in that order.
- **Safety** — it never writes under mn's folder, never modifies an existing tote record, can be rerun without importing anything twice and refuses to run as root.
- **Backups** — with `--apply`, every tote file that is modified is first copied to `FILE.bak-<date>-<time>`.

`--from DIR` and `--to DIR` choose other locations; `--home DIR`, `--system-bin DIR`, `--verbose` and `--help` complete the set. Read the dry run first, then check the result with `tote co -l`, `tote repos`, etc.

## Prerequisites {#prerequisites}

- A terminal of at least 24 columns by 7 lines; below that, the interface asks for a larger terminal. The full layout needs about 70 by 20, smaller terminals get the compact layout
- A UTF-8 locale for the symbols; with another locale, on the Linux console or with `--ascii`, tote draws in ASCII and without accents
- `ssh` for connections and `git` for repositories (checked by `tote doctor`)
- A clipboard for copying: tote tries `wl-copy` (Wayland), `xclip`, then `xsel` (X11), and otherwise sends an OSC 52 sequence to the terminal

## Troubleshooting {#troubleshooting}

Start with `tote doctor`: every warning prints its fix.

### Enter on a repository does not change the directory

- The shell integration is not loaded: add `eval "$(tote init bash)"` (or `zsh`) to `~/.bashrc` or `~/.zshrc`, then open a new terminal
- In a shell where the `tote` function is defined, do not run `command tote`: `tote doctor` would not see the integration

### tote command not found

- Check that `~/.local/bin` (script) is in the `$PATH`
- `tote doctor` also warns when the `PATH` finds another `tote` before the one that is running

### Copying does not work

- VTE-based terminals (GNOME Terminal) ignore OSC 52: install `xclip`, `xsel` or `wl-clipboard`, or select with `Shift`+drag and copy with `Ctrl+Shift+C`
- In tmux, OSC 52 requires `set -g set-clipboard on`
- On macOS, there is no `pbcopy` path: use a terminal that supports OSC 52 (iTerm2, kitty, WezTerm, Ghostty) or select with `Option`+drag

### The interface displays badly

- Try `tote --ascii`, `TOTE_COLOR=none tote` or the `mono` theme
- To rule out a plugin, run `tote --no-plugins`
- `tote config path` shows where your files are

### A record is refused or invalid

- A `via` that contains a quote, or a text field longer than 4096 bytes, is refused by `add` and by the forms; when already present in a file, the record is loaded as _invalid_: the file stays usable, `tote doctor` names the line, the shell ignores the record and `tote co <name>` refuses it until you fix it
- A name used twice (alias, repository or function) is reported by `tote doctor`, and the shell keeps the first one

### Known limitations {#limits}

- The line tote puts on your prompt runs inside the `tote` function: a `declare` or `typeset` at the start is therefore local to the function. Assignments, `export`, `cd` and the rest work normally
- A few messages remain in English: the free text of a TOML syntax error, a system I/O error and some details of `tote doctor`
- Closing the terminal (SIGHUP) stops the process immediately; whatever it left in the plugins' `.staging` folder is deleted by a later installation, after an hour
