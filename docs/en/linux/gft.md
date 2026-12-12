---
title: "GitHub Fetch Tool"
description: "Lightweight CLI tool to fetch GitHub releases, list and install binary assets, with a local cache and self-update — no authentication needed."
---

## Installation {#install}

### Via curl (recommended)

```bash
curl -fsSL https://dropr.sylvain.sh/bash/gft@latest/install.sh | sh
```

### Via apt (Debian, Ubuntu) {#apt}

From the [Launchpad PPA](https://launchpad.net/~20syldev/+archive/ubuntu/gft), for Ubuntu 22.04, 24.04 and 26.04 and their derivatives:

```bash
sudo add-apt-repository ppa:20syldev/gft
sudo apt install gft
```

It is then updated like any other package:

```bash
sudo apt update && sudo apt upgrade gft
```

On Debian, or without the PPA, use the `.deb` attached to each [GitHub release](https://github.com/20syldev/gft/releases/latest):

```bash
sudo apt install ./gft_<version>_all.deb
```

The package is named `gft` and is identical for all architectures. It installs `/usr/bin/gft`, the `gfv` alias, the Bash and Zsh completions and the manual page. It depends on `curl` and on `mawk` or `gawk`, recommends `git` (for `gft stash`), `unzip` (for `.zip` installs) and `gh`, and only suggests `xdg-utils` (for `--open`).

Each release provides `gft_<version>_checksums.txt` (the SHA-256 of the `.deb`) and its minisign signature `gft_<version>_checksums.txt.minisig`. To verify a download, put the three files in the same folder, fetch the repository's public key at the release tag, then verify:

```bash
curl -fsSLO https://raw.githubusercontent.com/20syldev/gft/<version>/packaging/minisign.pub
minisign -V -H -p minisign.pub -m gft_<version>_checksums.txt
sha256sum --strict -c gft_<version>_checksums.txt
```

`-H` makes minisign reject an old-style signature that is not made over the file's hash; the release's signature is, so keep it.

### Manual installation

```bash
# Download and run the installer
./install.sh

# Or manually:
cp gft /usr/local/bin/
chmod +x /usr/local/bin/gft
```

### Update and uninstallation

```bash
# Update gft to the latest version
gft update

# Uninstall gft
gft delete

# Check whether an update is available
gft --check-update
```

`gft --check-update` compares versions numerically: an older version reports an update, an identical version is up to date, and a newer version (a development build) is reported as such and is never downgraded by `gft update`.

A gft installed through apt is managed by apt:

- `gft update`, `gft --upgrade`, `gft delete` and `gft uninstall` change nothing: they print the apt command to run (`sudo apt update && sudo apt upgrade gft`, or `sudo apt remove gft`) and exit with code 1. For the `.deb` of a GitHub release, the hint is to download the new `.deb` from the releases page and then run `sudo apt install ./gft_<version>_all.deb`.
- `gft --check-update` still works and prints that same hint in place of `gft --upgrade`.
- Do not mix `curl | sh` and apt: `install.sh`, `update.sh` and `delete.sh` refuse to run as long as the `gft` package is installed, and print the apt command.

The package identifies itself through `/usr/share/gft/install-method`, which gft reads next to the real script (`../share/gft/install-method`). Installations made with `install.sh` or by hand do not have this file and keep their usual `gft update` and `gft delete`.

## Usage {#usage}

### Basic syntax

```bash
gft [options] [--] <user/repo> [tag]
```

Options can come before or after the repository. Everything that follows `--` is a repository or a tag, never an option or a command.

### Quick examples

```bash
# Get the info of the latest release
gft cli/cli

# Get a specific version
gft nodejs/node v22.0.0

# List all the binary assets
gft cli/cli --assets

# Automatically detect the right binary for your OS
gft cli/cli --detect

# Download a specific asset (--get takes a case-insensitive grep pattern)
gft cli/cli --get "linux-amd64.deb"

# Download the asset with exactly this name (no pattern, no menu)
gft cli/cli --asset=gh_2.104.0_linux_amd64.tar.gz

# Replace a file that already exists (a download never overwrites otherwise)
gft cli/cli --get linux-amd64.tar.gz --force

# Get only the version number (for scripts)
VERSION=$(gft nodejs/node -q)

# Show the release notes
gft cli/cli --notes

# Choose the folder for downloads or for the installed binary
gft cli/cli --get linux-amd64.tar.gz --dir ~/Downloads
gft junegunn/fzf --install --dir ~/.local/bin

# JSON output (see the dedicated section)
gft cli/cli --json
gft cli/cli --releases --json

# End the options: what follows is a repository or a tag
gft -- <repo> <tag>

# Compare two releases
gft cli/cli v2.40.0..v2.50.0

# List the latest releases (about ten)
gft cli/cli --releases

# Include pre-releases when resolving the latest
gft cli/cli --pre

# Automatically install the binary into the PATH
gft cli/cli --install

# Install into ~/.local/bin (never /usr/local/bin)
gft cli/cli --install --user

# One entry per line for programs (see the Scripting section)
gft --releases --plain -- cli/cli
gft --assets --detect --plain -- cli/cli

# Download the source archive (non-interactive, for scripts)
gft cli/cli --source zip

# Download and verify SHA256 integrity
gft cli/cli --get linux-amd64 --checksum

# Open the release page in the browser
gft cli/cli --open

# Update gft
gft update

# Uninstall gft
gft delete
```

### Git stash management {#stash}

```bash
# List the stashes of the current repo
gft stash list

# Show the diff of a stash
gft stash show 1

# Delete a stash (with confirmation)
gft stash drop 0

# Delete all stashes without confirmation
gft stash clean -y
```

## Alias {#alias}

`gfv` is available as an alias of `gft`.

## Features {#features}

- Automatic detection of the latest release
- Listing of binary assets (`--assets`)
- Listing of the latest releases (`--releases`, first page)
- Inclusion of pre-releases (`--pre`)
- Automatic platform detection (`--detect`) — finds the right binary for your OS/arch
- Direct download by pattern (`--get`)
- Automatic installation of binaries into the PATH (`--install`)
- Non-interactive download of source archives (`--source zip|tar`)
- SHA-256 or SHA-512 verification after download (`--checksum`), strict: it fails when it cannot conclude
- Download by exact file name (`--asset=NAME`), never over an existing file without `--force`
- Installation for the current user only (`--install --user`)
- Line-oriented output for programs (`--plain`), with fixed exit codes
- Display of the release notes (`--notes`)
- Stable JSON output for scripts (`--json`), with the same keys whether `gh` is logged in or not
- Single destination folder for downloads and the installed binary (`--dir`)
- Commands recognized only as the first argument, `--` to end the options
- Quiet mode — just the version string (`-q`)
- Version comparison (`v1.0..v2.0`)
- Update check (`--check-update`)
- Built-in self-update (`gft update`) and uninstallation (`gft delete`), left to apt when gft is installed as a package
- Opening of the release page in the browser (`--open`)
- Local response cache (`~/.config/gft/cache/`, folder configurable via `GFT_CACHE_DIR`) with a TTL configurable via `GFT_CACHE_TTL`
- Works without GitHub authentication
- Follows renamed or transferred repositories and reports their new name
- Reads release data through the `gh` CLI when it is installed and logged in, with the same JSON in both cases
- Loading indicator on network operations (`GFT_NO_SPINNER` to turn it off)
- Automatic ASCII fallback on non-UTF-8 terminals (`GFT_ASCII` to force it)
- Respects the `NO_COLOR` convention and pipe detection
- Debian package (`.deb`) with signed checksums, and Ubuntu PPA
- Bash and Zsh completion
- Manual page (`man gft`)
- Git stash management (`gft stash list|show|drop|clean`)

## How it works {#internals}

gft fetches the GitHub release pages directly, so it:

- Requires **no authentication** (no token setup)
- Has **no rate limit problem** without `gh` (it reads web pages, not the API)
- Works on any machine with `curl` and `bash`

Responses are cached locally in `~/.config/gft/cache/` to avoid repeated network requests (default TTL: 300 seconds, configurable via `GFT_CACHE_TTL`; folder configurable via `GFT_CACHE_DIR`). Use `--no-cache` to bypass the cache once, or `--clear-cache` to empty it: only the entries gft wrote are deleted, not the other files in the folder.

gft also follows renamed or transferred repositories: a redirect from GitHub is followed, and the new name is used (and reported in the `repository` field of the JSON).

When the `gh` CLI is installed and authenticated, gft reads the release data from the GitHub API through it; the JSON has the same keys in both cases. To complement this tooling, [mn](/en/help/linux/mn) offers an interactive menu to manage your SSH connections, local repos and Bash aliases from the terminal. Its successor [tote](/en/help/linux/tote) ships a plugin that relies on gft to manage the stashes of a registered repository and display its latest release, assets and notes.

## Commands {#commands}

| Command              | Description                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `gft update`         | Update gft to the latest version (prints the apt command instead when gft is installed through apt)  |
| `gft delete`         | Uninstall gft, alias: `uninstall` (prints the apt command instead when gft is installed through apt) |
| `gft stash [action]` | Manage git stashes (list, show, drop, clean)                                                         |

These commands are only recognized as the first argument: `gft user/update` or `gft cli/cli stash` never run any of them.

## Options {#options}

| Option                 | Description                                                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--`                   | End of options: what follows is a repository or a tag                                                                       |
| `-h, --help`           | Show the help                                                                                                               |
| `-v, --version`        | Show the version                                                                                                            |
| `--check-update`       | Check whether a new version of gft is available (older, up to date or newer than the release)                               |
| `--upgrade`            | Update gft to the latest version                                                                                            |
| `--releases, --list`   | List the latest releases (first page)                                                                                       |
| `--assets`             | List the binary assets of the release                                                                                       |
| `--detect`             | Detect the OS/arch, highlight the ideal asset                                                                               |
| `--get <pattern>`      | Download the asset matching a basic regular expression (`grep -i`); several matches ask which one                           |
| `--asset <name>`       | Download the asset with exactly this file name, or install it with `--install`                                              |
| `--install`            | Download, extract and install the binary into the PATH                                                                      |
| `--user`               | With `--install`: install into `~/.local/bin` (never `/usr/local/bin`)                                                      |
| `--force`              | Replace an existing file; downloads refuse to do so otherwise                                                               |
| `--plain`              | With `--releases` or `--assets`: one entry per line, nothing else                                                           |
| `--dir <folder>`       | Write the files of `--get`, `--asset` and `--source`, the interactive download and the binary of `--install` to this folder |
| `--source zip\|tar`    | Download the source archive (non-interactive)                                                                               |
| `--checksum, --verify` | Verify the SHA-256 (or SHA-512) of a download with the release's checksum file; fails when it is impossible                 |
| `--notes`              | Show the release notes                                                                                                      |
| `--json`               | JSON output                                                                                                                 |
| `-q, --quiet`          | Show only the version tag                                                                                                   |
| `--pre, --prerelease`  | Include pre-releases when resolving the latest (with `--releases --plain`: list them)                                       |
| `--open`               | Open the release page in the browser                                                                                        |
| `--no-color`           | Disable colored output                                                                                                      |
| `--no-cache`           | Ignore the response cache                                                                                                   |
| `--clear-cache`        | Empty the cache (only the entries written by gft)                                                                           |
| `-y, --yes`            | Delete stashes without confirmation (`gft stash`)                                                                           |

`--dir`, `--source` and `--asset` also accept the `--option=value` form, and `--pre`, `--no-cache` and `--checksum` (alias `--verify`) accept `=true|false` (as well as `1`, `0`, `yes`, `no`, `on`, `off`, in any case). The last occurrence on the line wins, and an invalid value is a usage error (exit code 2). `--dir=~` and `--dir=~/folder` expand the tilde themselves. `--dir` always requires an existing, writable folder.

## Scripting and exit codes {#scripting}

### Exit status {#exit-status}

| Code | Meaning                                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Success, including an empty list                                                                                                                                                   |
| 1    | An error: repository or release not found, network error, file already exists, download or checksum failure                                                                        |
| 2    | A usage error: invalid value or combination of options, `--asset` that is not a simple file name or that designates several assets, several results for `--get` without a terminal |

The separate forms of the options that already existed keep code 1 for their usage errors (`--source rar`, `--dir` without a value, an unknown option). Their `=` forms (`--source=rar`, `--dir=`) are usage errors with code 2, like an invalid boolean.

### `--plain` output {#plain}

`gft --releases --plain [--pre[=BOOL]] -- user/repo` and `gft --assets --plain [--detect] [--pre[=BOOL]] -- user/repo [tag]` print one entry per line on standard output and nothing else: no title, no hint, no loading indicator, no color. Messages and errors go to standard error, and standard input is never read.

```
$ gft --releases --plain -- cli/cli
v2.104.0	2026-11-12
v2.103.3	2026-10-26

$ gft --assets --detect --plain -- cli/cli
gh_2.104.0_linux_amd64.tar.gz	recommended
gh_2.104.0_checksums.txt
gh_2.104.0_linux_386.deb
```

- `--releases --plain`: the first page of releases (ten at most), from newest to oldest, in the form `tag<TAB>YYYY-MM-DD`, with ` prerelease` after the date for a pre-release. Pre-releases only appear with `--pre`.
- `--assets --plain`: the file names of the assets, decoded and without duplicates. With `--detect`, those that suit this system come first, with `recommended` in a second column (packages, checksums and signatures are never recommended, since `--install` never picks them).
- The words `recommended` and `prerelease` are fixed: they are not translated and do not depend on the locale.
- Names that do not look like a simple file or tag name are discarded: empty lines, control or invisible characters, invalid UTF-8 bytes, tabs, duplicates, tags containing `..`, tags `latest`, `main` and `master`, and, for assets, any name with a slash, a backslash or a leading dot. At most 200 lines are printed.
- Only public pages are read (never `gh`, never the API): nothing is listed for a private repository.
- The whole run, requests included, has a single time limit of 8 seconds (`GFT_PLAIN_TIMEOUT`, whole seconds from 1 to 9999). If time runs out while reading a long list, the list is cut off and a message goes to standard error.
- Exit code: 0 with an empty output when there is nothing to list, 1 for a network error or a nonexistent repository, 2 for a usage error. `--plain` goes with `--releases` or `--assets` (`--detect` counts) and with no other mode (`--json`, `-q`, `--get`, `--install`...); options that do not apply to a list (`--force`, `--dir`, `--checksum`) are accepted and ignored.

### Downloads {#downloads}

- `--asset=NAME` compares the file name exactly, after URL decoding: no pattern, no substring, no menu. A name that is not a simple file name (slash, backslash, leading dot, control character) is rejected. It works alone (download) and with `--install`. With no match the code is 1, and when two assets decode to the same name gft stops with code 2 rather than picking one.
- `--get` takes a basic regular expression for `grep -i`, so `.` matches any character. When several assets match and there is no terminal, gft lists them on standard error and exits with code 2 instead of waiting for an answer.
- A download never replaces an existing file (`--get`, `--asset`, `--source`): add `--force`. `--install` always replaces the installed binary, which is how an update works: the new binary is written next to it and then renamed over it, so a read-only or running binary and a symbolic link are replaced and never written through. A failed or interrupted download leaves nothing behind, and an HTTP error page is never saved as a file.
- `--source` names the file after the tag, made harmless: a slash or any character other than letters, digits and `._@+-` becomes `_`, and leading dots are removed.
- `--install` without `--asset` or `--get` only picks a `.tar.gz`, a `.tgz`, a `.zip` or a plain binary: never a package (`.deb`, `.rpm`, `.apk`, `.pkg`, `.msi`, `.dmg`, `.snap`...), a checksum, signature or SBOM file, nor an archive that gft cannot extract (`.tar.xz`, `.7z`...). Name such a file with `--asset` to install it anyway.
- `--install --user` installs into `~/.local/bin`, created if needed. Without it, gft keeps its order: `/usr/local/bin` if it is writable, otherwise `~/.local/bin`, otherwise `~/bin`. `--user` and `--dir` cannot be combined.

### Checksums {#checksums}

`--checksum` compares the download with a checksum file of the same release, and fails (non-zero code) as soon as it cannot conclude: no checksum file, file missing from the list, no hash found, hash that is neither SHA-256 nor SHA-512, neither `sha256sum` nor `shasum` (`sha512sum` for SHA-512), or a checksum file that cannot be downloaded. The download is verified before being put in place: on a mismatch or any other failure it is deleted, and a file that existed before (with `--force`) is kept. `--checksum` does not go with `--source` (a source archive has no checksum file): it is a usage error, code 2. The names in the list are compared exactly (a leading `*` is ignored), and a file that contains only a single hash is only valid for the file whose name it bears (`app.tar.gz.sha256`). This proves that the download is intact, not that it is authentic: the list comes from the same release.

### Other behaviors {#other}

- `-q` on a repository with no release at all prints `No release found` on standard error and exits with code 1, instead of printing `main`.
- `gft user/repo v1..v2` compares the decoded tags, so scoped tags like `astro@7.0.0` are found.

## Environment variables {#env}

| Variable            | Description                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `NO_COLOR`          | Set to any value to disable colors                                                                                             |
| `GITHUB_TOKEN`      | Read by `gh` (if installed) to authenticate, not by gft itself                                                                 |
| `GFT_CACHE_TTL`     | Cache duration in seconds (default: 300)                                                                                       |
| `GFT_CACHE_DIR`     | Response cache folder (default: `~/.config/gft/cache`); `--clear-cache` only deletes the cache entries (`https_*`) it contains |
| `GFT_PLAIN_TIMEOUT` | Time limit of `--plain` in seconds, for the whole run: 1 to 9999 (default: 8)                                                  |
| `GFT_NO_SPINNER`    | Set to any value to turn off the loading indicator                                                                             |
| `GFT_ASCII`         | Set to any value to force ASCII symbols                                                                                        |

## JSON output {#json}

`gft <user/repo> [tag] --json` prints a single object, with the same keys whether the data comes from the GitHub API (`gh` logged in) or from the web pages. The output is compact on a single line when standard output is not a terminal, and indented on a terminal.

```json
{
    "schema": 1,
    "repository": "cli/cli",
    "tag": "v2.104.0",
    "name": "GitHub CLI 2.104.0",
    "published_at": "2026-11-12T19:03:51Z",
    "prerelease": false,
    "release_url": "https://github.com/cli/cli/releases/tag/v2.104.0",
    "repo_url": "https://github.com/cli/cli",
    "zip_url": "https://github.com/cli/cli/archive/refs/tags/v2.104.0.zip",
    "tarball_url": "https://github.com/cli/cli/archive/refs/tags/v2.104.0.tar.gz",
    "source": "api",
    "assets": [
        {
            "name": "gh_2.104.0_checksums.txt",
            "url": "https://github.com/cli/cli/releases/download/v2.104.0/gh_2.104.0_checksums.txt",
            "digest": "sha256:180df77fb931591d5d65e33f02a76c9ade314d1c335569af73cc6c8fcb365d2c"
        }
    ]
}
```

| Key                                                 | Type           | Notes                                                                      |
| --------------------------------------------------- | -------------- | -------------------------------------------------------------------------- |
| `schema`                                            | integer        | `1`, only increased on a breaking change                                   |
| `repository`                                        | string         | As given, or its current name if it was renamed or transferred             |
| `tag`                                               | string         | Release tag                                                                |
| `name`                                              | string         | Release title, or the tag if it has none                                   |
| `published_at`                                      | string \| null | Publication date, ISO 8601 in UTC                                          |
| `prerelease`                                        | boolean        |                                                                            |
| `release_url`, `repo_url`, `zip_url`, `tarball_url` | string         |                                                                            |
| `source`                                            | string         | `"api"` (via `gh`) or `"web"` (GitHub pages)                               |
| `assets`                                            | array          | Sorted by name: `name`, `url` (strings), `digest` (`"sha256:..."` or null) |

When the release cannot be found, nothing is written to standard output: the error goes to standard error and the exit code is 1.

`gft <user/repo> --releases --json` prints an array of the first ten releases, from newest to oldest, each with `tag`, `name`, `published_at` and `prerelease` (typed as above), or `[]` if there are none.

## Sample output {#output}

```
→ Looking up user/repo (latest)...

✓ Latest release: vX.Y.Z

- Repository:  user/repo
- Tag:         vX.Y.Z

> Links
  ├─ Repository:   https://github.com/user/repo
  ├─ Releases:     https://github.com/user/repo/releases
  └─ This release: https://github.com/user/repo/releases/tag/vX.Y.Z

> Source Archives
  ├─ ZIP:    https://github.com/user/repo/archive/refs/tags/vX.Y.Z.zip
  └─ TAR.GZ: https://github.com/user/repo/archive/refs/tags/vX.Y.Z.tar.gz

> Quick Commands
  ├─ curl -LO "https://github.com/user/repo/archive/refs/tags/vX.Y.Z.zip"
  ├─ curl -LO "https://github.com/user/repo/archive/refs/tags/vX.Y.Z.tar.gz"
  └─ git clone --depth 1 --branch vX.Y.Z https://github.com/user/repo.git

→ Download? (z)ip, (t)ar.gz, (n)o [n]:
```

## Why gft rather than gh cli? {#comparison}

|                         | gft                   | gh cli                            |
| ----------------------- | --------------------- | --------------------------------- |
| Authentication required | No                    | Yes                               |
| Setup needed            | None                  | `gh auth login`                   |
| Binary asset listing    | `--assets` (no auth)  | `gh release view` (auth required) |
| Platform detection      | `--detect`            | Not available                     |
| Download by pattern     | `--get pattern`       | Manual URL                        |
| Dependencies            | curl, bash, awk, grep | Go binary (~50 MB)                |
| Size                    | ~90 KB                | ~50 MB                            |

## Prerequisites {#prerequisites}

- `curl` (for HTTP requests)
- `bash` (>= 4.0)
- Internet connection
- `mawk` or `gawk`, and GNU `grep` (present on Debian and Ubuntu; the apt package depends on `curl` and `mawk | gawk`)
- Optional: `gh` CLI, logged in, to read release data from the API (`--json`, `--releases --json`, `--notes`)

## Troubleshooting {#troubleshooting}

### Repository not found or private

- Check the spelling of the user name and the repository
- Make sure the repository is public: private repositories are not supported, even with `gh`

### No release found

- The repository may not have any releases
- Check on `https://github.com/username/repository/releases`

### Download error

- Check the internet connection
- The specified tag may not exist

## Known limitations {#limitations}

- Public repositories only: gft checks anonymously that the repository exists on github.com, so a private repository is rejected even if `gh` is logged in.
- Without `--pre`, resolving the latest release cuts a tag that contains a slash at the slash. You then have to give the tag explicitly (`gft owner/repo vscope/1.2.3`).
- With `--pre`, `-q` prints the tag as GitHub encodes it in the page (`core%4013.4.0`), whereas `--json` decodes it (`core@13.4.0`).
- `--releases` and `--releases --json` only cover the first page of releases (about ten).
