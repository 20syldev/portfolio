---
description: "Interactive cleanup of Claude Code sessions: the heaviest and the oldest first."
longDescription: "Command-line tool, published on npm, that lists Claude Code sessions by size, shows what they were about, lets you mark the ones to delete and can send a reminder. Full-screen interface written by hand in TypeScript, with no dependency at all, with protection of open and recent sessions, a deletion that never follows a link and an interface in French and English."
---

## About {#about}

ccleanup cleans up the sessions of [Claude Code](https://claude.com/claude-code). Claude Code keeps each conversation as a transcript in `~/.claude/projects`, and a few long sessions quickly weigh several gigabytes.
The tool lists them by size, shows what each one was about, lets you mark the ones to delete and can send a reminder to come back and tidy up.
It runs without installation with `npx ccleanup`, it is published on [npm](https://www.npmjs.com/package/ccleanup) and the code is on [github.com/20syldev/ccleanup](https://github.com/20syldev/ccleanup).

![The full tour: the scan fills the list, three sessions are marked, a search, the details of a session, then the confirmation box](/images/projects/ccleanup/hero)

## Why this project? {#why}

Claude Code deletes on its own, without any message, the sessions older than 30 days. This limit can be pushed back with `cleanupPeriodDays` in `~/.claude/settings.json`, but the sessions then pile up until they are removed by hand.
ccleanup fills this gap: instead of letting everything go after 30 days, you choose what goes, starting with the biggest and the oldest.
It never modifies that settings file.

## Usage {#usage}

The tool runs with what you already have at hand: `npx ccleanup`, `bunx ccleanup@latest` or `pnpm dlx ccleanup`. Nothing is deleted without asking:

```bash
npx ccleanup                      # interactive list
npx ccleanup --older-than 14d     # same, with the sessions older than 14 days already marked
npx ccleanup --list               # print the list and exit
npx ccleanup --older-than 30d --min-size 100M --dry-run    # preview of a bulk cleanup
npx ccleanup --theme light        # a light palette, without asking the terminal
```

Without the interface, `--yes` immediately deletes the targeted sessions, without confirmation. It requires `--older-than` or `--min-size`, and `--dry-run` first shows what would be deleted.
When the output is not a terminal, the tool prints the list instead of opening the interface.

## The interface {#ui}

The list opens right away and grows as the sessions are measured.
The header shows the totals, what is marked, what could be freed and what has been, and the deletions run in the background with a status per row, so the list stays usable.

![The scan in progress: the list fills up as the measurements come in, with a firefly on the scan row and embers under the rows](/images/projects/ccleanup/scan.svg)

- **Mark** — `space` marks or unmarks the session then moves on in the direction of the last move, `a` marks everything, `o` marks the sessions older than `--older-than` (14 days by default)
- **Sort** — `s` cycles the sort between size, age and project, `S` reverses the order
- **Search** — `/` filters by project, title, folder or identifier, `enter` keeps the filter and `esc` clears it
- **Details** — `i` shows what the session is made of and how to resume it, and `c` exits to run `claude --resume` on it
- **Delete** — `enter` opens a confirmation box that lists the marked sessions and the space freed; `e` shows the deletion errors
- **Move around** — arrows or `j` and `k`, `PgUp` and `PgDn`, `g` and `G`; the mouse works with `CCLEANUP_MOUSE=1` (click to select, second click to mark, right click for the details)
- **Help** — `?` shows the help and the legend, `q` or `esc` quits; `Ctrl+C` twice also quits, `Ctrl+Z` suspends

![The confirmation box: it lists the marked sessions and the space they free](/images/projects/ccleanup/confirm.svg)

![A search then the details of a session: what it is made of and how to resume it](/images/projects/ccleanup/details.svg)

The screenshots are drawn from the real interface, on made-up sessions.

The colors follow the terminal: true color, 256 or 16 colors, or none. The background is requested from the terminal (OSC 11, then `COLORFGBG`) and a light background gets a darker palette. `--theme dark` or `--theme light`, or `CCLEANUP_THEME`, skips that question and sets the palette.
`CCLEANUP_ASCII=1` draws the interface with ASCII characters only, `NO_COLOR` and `FORCE_COLOR` turn the colors off or force them, and `CCLEANUP_LANG=fr|en` picks the language, French by default on a system in French.

## What gets deleted {#safety}

A session is a `<uuid>.jsonl` transcript in `~/.claude/projects/<project>/`, plus what Claude Code stores next to it: the `<uuid>/` folder (tool results, subagents, workflows), `file-history/<uuid>`, `session-env/<uuid>` and `debug/<uuid>.txt`.
Its temporary folder goes too: Claude Code keeps the scratchpad and the pasted images of the session there, which `claude purge` leaves behind. Everything is deleted together and the sizes are added up.

- **Only sessions are touched** — only the entries named after a session UUID are listed or deleted, and the rest is left as it is: a project's `memory/` folder, `history.jsonl`, the settings, the skills and the plugins
- **Checked paths** — each path must be inside the configuration folder, or inside its own `claude-<uid>` folder of the temporary directory, without going through a link, and carry the session's name before it is touched
- **Open sessions protected** — a session open in a running Claude Code is marked `open` and never deleted, even with `--include-recent`: the tool reads the file that Claude Code keeps for each instance (`sessions/<pid>.json`), checks that the process is running, looks on Linux for the identifiers passed to the running commands (`--resume <id>`), and checks again right before deleting
- **Recent sessions protected** — those modified less than 30 minutes ago are marked `recent`, because one of them may be running without a file, and they can only be deleted with `--include-recent`
- **Several configuration folders** — without `--claude-dir`, all the ones that exist are listed together (`$CLAUDE_CONFIG_DIR`, `~/.claude` and `~/.config/claude`), each one only once even through a link; an unreadable folder is reported with its path rather than treated as empty

A deleted session can no longer be resumed with `claude --resume`. Windows is not supported yet.

## Reminder {#reminder}

```bash
npm i -g ccleanup
ccleanup --install-reminder --every weekly --older-than 14d --notify-above 1G
```

This command writes a service unit and a timer in `~/.config/systemd/user` and enables the timer. Every week, the tool examines the sessions and sends a desktop notification, only when more than 1 GB can be freed.
`--dry-run` prints the units without writing anything, `--uninstall-reminder` removes them, or says there are none, and `--check` runs by hand what the reminder runs, without deleting anything.
There is only one reminder: running `--install-reminder` again replaces the previous one, with the new frequency and the new filters. The notification goes through `notify-send`, and `CCLEANUP_NOTIFY` lets you use another command.

## Update notice {#update}

When the interface closes, a line reports that a newer version exists. This is the tool's only network call: it queries the npm registry at most every 12 hours, and keeps the response in `$XDG_CACHE_HOME/ccleanup/update.json`.
The request carries nothing about the user or their sessions, delays neither the startup nor the exit and is abandoned if it is not finished in time. Nothing is requested with `--list`, `--check`, `--yes` or `--dry-run`, under `npx` or in CI, nor when `NO_UPDATE_NOTIFIER` is set.

## Tech stack {#tech}

The tool is written in strict **TypeScript** for **Node.js** 22.12 or later, with no runtime dependency: the full-screen interface, the colors, the mouse and the detection of the terminal background are written by hand, and the language is read from `src/i18n`.
The tests run with Node's built-in runner (`node --test`), the project is checked by ESLint and Prettier, and the screenshots of the interface are regenerated from the real view, with a check that they are up to date.
Continuous integration runs `npm run check` and the tests on every push, and each GitHub release publishes the package to npm with a provenance attestation, after checking that the tag matches the version of the `package.json`.
The project is released under the **BSD-3-Clause** license.
