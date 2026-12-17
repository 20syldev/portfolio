---
description: "A system monitor for the terminal, with a pixel dog who keeps calm while the room catches fire."
longDescription: "Command-line tool that shows the cores, load, memory, temperature, disks, network, biggest processes and servers listening on a port, in a full-screen interface. A pixel dog sits in the middle, coffee in hand, while the floor catches fire as the machine heats up. Written in TypeScript for Node.js, with no dependencies at all, it reads /proc and /sys directly."
---

## About {#about}

hotdawg is a system monitor for the terminal, a bit of a joke. Its tagline, _Hot dawg, can you cook one on your laptop?_, pretty much says it all: it shows the cores, load, memory, temperature, disks, network, biggest processes and servers listening on a port, and a pixel dog sits in the middle of it all with its coffee, unfazed.
The hotter the machine gets, the more the floor catches fire around the dog.
It runs with no install using `npx hotdawg`, depends on nothing, reads `/proc` and `/sys` directly and is light enough to stay open in a corner.
The code is on [github.com/20syldev/hotdawg](https://github.com/20syldev/hotdawg).

![The machine goes from calm to hot to critical, and the dog and the flames follow](/images/projects/hotdawg/hero)

## The mood {#mood}

The dog and the header follow the state of the machine, and the text follows the dog. The default thresholds are these:

- **Calm** — everything is under the thresholds: `all good`, a green dot and a dog blinking above its coffee
- **Hot** — temperature from 75 °C, load from 70% or memory from 80%: `this is fine.`, an amber dot, red cheeks, sweat and smoke
- **Critical** — temperature from 90 °C, load or memory from 95%: `this is NOT fine`, a flashing red banner, tall flames and wide-open eyes

![The three moods: all good, this is fine, this is NOT fine](/images/projects/hotdawg/moods.svg)

The mood does not flicker at the edge of a threshold: to go back down, the measures have to drop 3 °C (or 5 points) below the limit. The temperature thresholds are set with `--hot-temp` and `--crit-temp`.
In a terminal smaller than 70x28, there is no dog or banner anymore: the mood can then only be read in the dot and in the phrase.

## Usage {#usage}

The tool runs with what you already have at hand: `npx hotdawg`, `bunx hotdawg@latest` or `pnpm dlx hotdawg`.

```bash
npx hotdawg                       # the interface
npx hotdawg --once                # print one frame and exit
npx hotdawg --json                # print the measures as JSON and exit
npx hotdawg --interval 2000       # measure every 2 seconds
npx hotdawg --no-anim             # animations off: lighter, nicer over SSH
npx hotdawg --hot-temp 65 --crit-temp 80
npx hotdawg --theme light         # a light palette, without asking the terminal
```

From a clone, `npm install` also builds `dist/`, and `npm link` puts `hotdawg` in the `PATH`.

## The tabs {#tabs}

Six tabs can be browsed with the arrows, `tab` or the `1` to `6` keys:

- **Overview** — the pulse, whose peaks rise as high as the load, one bar per core, memory and temperature, then, from 92 columns, a column with the bar console, the network, the battery and the biggest processes
- **CPU** — the model, a history tile per core, the frequency and the temperature
- **Memory** — used, cached and free in a single bar, the swap, the history and the biggest processes
- **Disk** — one gauge per mounted disk, and the read and write throughput as two curves
- **Network** — receive on top, send below, with the peaks, then each interface and its totals
- **Processes** — a table with one bar per process, sortable, then the TCP ports your own processes listen on, with a `kill` that asks for confirmation first

![The CPU tab: one tile per core with its load and history, then the frequency and the temperature](/images/projects/hotdawg/cpu.svg)

![The Network tab: what comes in rises, what goes out hangs from the same line](/images/projects/hotdawg/network.svg)

The screenshots are drawn from the real interface, on a made-up machine.

The overview shows what fits: when the terminal is short or narrow, the least important goes first (the biggest processes, then the battery, then the network), and the console shrinks to three lines.
Core loads, overall load, network and disk throughput and the GPU are smoothed over about 2 seconds: a core that works in bursts does not jump from 0 to 100% on every measure and the mood does not flicker. Temperature, memory, frequency and battery are not smoothed. `--json` prints the raw measures.

## Listening ports {#ports}

The Processes tab answers the question "what is still running on 3000?"

![The Processes tab: one bar per process, the selected row highlighted, and below it the ports your own processes listen on](/images/projects/hotdawg/processes.svg)

A process that listens shows its lowest port in a `:PORT` column of the table, and a "Listening ports" section lists one row per process:

- **Its ports** and a **short command** that names the launcher rather than the worker (`next dev`, not `next-server`)
- **The memory** of the process and its direct children, and **since when** it has been running
- **The project folder** and **who started it**: a VS Code, Cursor or Windsurf terminal, Claude Code, tmux, screen, SSH, a systemd service

A server whose launcher is gone, with nobody left in front of it, is marked "left alone" in amber: those are the ones to look at first.
The line under the list gives the totals, with the number of ports, the number of servers left alone and the memory held, each process's memory being counted only once.

Only your own processes are listed, and the helpers of VS Code, Cursor, Windsurf and VSCodium are left out. Like the rest of the data, everything comes from `/proc`: this part only works on Linux.
When the terminal is short, the least interesting goes first: the extra rows, then "started by", then the project, then the section shrinks to its summary line, then only the table remains.

With `--json`, the `listeners` key lists these processes by lowest port: `pid`, `ports`, `name`, `mem` (in bytes), `shared`, `since` (in seconds), `project`, `tool` and `alone`. It is empty, and `available.ports` is `false`, outside Linux.

## The keys {#keys}

- **Tabs** — `←` `→` or `tab` for the next one, `shift+tab` for the previous one, `1` to `6` to go to a tab, click on a tab to open it
- **Processes** — `↑` `↓`, `PgUp` and `PgDn` or the wheel move the selection in the list that has focus, `l` switches from the table to the list of ports, `s` cycles the table sort between CPU, memory and name, `k` terminates the chosen process or server (`SIGTERM`) after a confirmation (`y` or `o`, any other key cancels)
- **General** — `p` pauses, `?` shows the help, `q` or `Ctrl+C` quits

## The update alert {#update}

When the interface closes, a line is left to say how the machine ended, in the color of its last mood and in the language of the interface. If a newer version exists, a second line points it out:

```
hotdawg  all good, see you next time.
         1.1.0 is available, you have 1.0.0: npm i -g hotdawg@latest
```

It is the tool's only network call. While the interface is open, it asks the npm registry (`https://registry.npmjs.org/hotdawg/latest`) for the latest version, at most every 12 hours, and keeps the answer in `$XDG_CACHE_HOME/hotdawg/update.json` (`~/.cache` by default).
The request contains nothing about you or your machine, it delays neither startup nor exit, and it is dropped if it has not finished in time: if you quit before the answer, there is no alert that time.
Nothing is requested with `--once` or `--json`, under `npx`, in continuous integration, or when `NO_UPDATE_NOTIFIER` is set.

## The options {#options}

- **`--once`** — prints one frame and exits, at the size of the terminal, otherwise according to `COLUMNS` and `LINES`, otherwise at 100x34; `HOTDAWG_TAB=1..6` picks the tab
- **`--json`** — prints the measures as JSON and exits
- **`--interval <ms>`** — time between two measures, 1000 by default and 250 at minimum
- **`--no-anim`** — turns the animations off: the pulse only advances one beat per measure and the flames stay frozen
- **`--hot-temp <°C>` and `--crit-temp <°C>`** — temperatures of the hot (75 by default) and critical (90) moods
- **`--lang <fr|en>`** — language of the interface
- **`--theme <dark|light>`** — palette to use, instead of asking the terminal for its background
- **`-h` and `-v`** — print the help and the version

The environment sets the rest:

- **`HOTDAWG_LANG=fr|en`** — language of the interface; French by default on a French system (`LC_ALL`, `LC_MESSAGES`, then `LANG`), English otherwise
- **`HOTDAWG_THEME=dark|light`** — same as `--theme`, the option winning
- **`HOTDAWG_ASCII=1`** — draws the interface with ASCII characters only, which is also automatic on `TERM=linux`
- **`NO_UPDATE_NOTIFIER=1`** — never looks for a new version
- **`NO_COLOR` and `FORCE_COLOR`** — turn the colors off or force them on

The colors follow the terminal: true color, 256 or 16 colors, or none. The background is requested from the terminal (OSC 11, then `COLORFGBG`) and a light background gets a darker palette. `--theme dark` or `--theme light` skips that question and picks the palette.

## What it reads {#reads}

Everything comes from the kernel. The only thing that leaves the machine is the update check described above, and the only thing written is its small cache:

- **Load and cores** — `/proc/stat` and `/proc/loadavg`
- **Memory and swap** — `/proc/meminfo`
- **Network** — `/proc/net/dev` and the addresses from the `os` module
- **Disks** — `/proc/diskstats`, `/proc/mounts` and `statfs`
- **Processes** — `/proc/<pid>/stat`, read only when a tab shows them
- **Listening ports** — `/proc/net/tcp`, `/proc/net/tcp6` and `/proc/<pid>/{fd,cmdline,cwd,environ,cgroup}` of your own processes
- **Temperature** — `/sys/class/thermal` and `/sys/class/hwmon`, preferring `k10temp` or `coretemp`
- **Frequency and GPU** — `/sys/devices/system/cpu/*/cpufreq` and `/sys/class/drm` (AMD)
- **Battery** — `/sys/class/power_supply`

On another system, the `os` module gives the load and memory, and what it cannot give (temperature, network, disk, processes, listening ports, frequency, GPU and battery) is marked as unavailable rather than made up.

## A light tool {#weight}

The measures are taken once a second, and the animation runs at four frames per second, on the overview and wherever the dog appears: the steam, the blink and the flames move a few pixels at a time.
A frame is compared with the previous one so that only the lines that changed are written. The process list is what costs the most: it is only read when it is displayed, at most every 2 seconds (5 on the overview), and kernel threads are skipped between two full reads.
Listening ports are only read on the Processes tab, at most every 2 seconds and for your own processes only: the first read, which looks for the owner of each socket, takes a fraction of a second.
`--no-anim` and a longer `--interval` lighten it further.

Measured on a laptop (i7-8565U) while it was busy with something else, so take it as an order of magnitude: 75 to 85 MB of memory up to a 126x40 terminal, 40 of which for Node itself, and 125 MB at 200x60. CPU use depends on the size of the terminal: 2 to 5% of a core at 100x34 (the Processes tab being the most expensive), 3 to 5% at 126x40 and about 7% at 200x60 with the animation, about half as much with `--no-anim`.

## Tech stack {#tech}

The tool is written in strict **TypeScript** for **Node.js** 22.12 or later, with no runtime dependency at all: the full-screen interface, the drawing of the pixel dog, the colors, the mouse and the detection of the terminal background are all written by hand, and the language is read from `src/i18n`.
The tests run with Node's built-in runner (`node --test`), which needs Node 22.18 or later to read TypeScript, the project is checked by ESLint and Prettier, and the screenshots of the interface are regenerated from the real view, with a check that they are up to date.
Continuous integration runs `npm run check` and the tests on every push and every pull request.
When a GitHub release is published, a second workflow runs the checks again, verifies that the tag matches the version in `package.json`, then publishes the package to npm with a provenance attestation.
The project is released under the **BSD-3-Clause** license.
