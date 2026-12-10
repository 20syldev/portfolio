---
description: "Pauses a process that deletes too many files at once, whatever tool started it."
longDescription: "Linux daemon written in Rust with aya: a small eBPF program in the kernel counts file deletions per user and, at the threshold (1000 in one second by default), stops the offending process (SIGSTOP). A desktop notification shows the last deleted file and offers to resume or kill, which limits the damage from a runaway code agent, a script or a mistyped rm -rf, without undoing it. It runs as a systemd service without root, installs through a Debian package and can ignore directories like node_modules."
tags: ["Rust", "eBPF", "Linux", "Daemon"]
---

## About {#about}

fsward pauses one of your processes that deletes a lot of files at once, whatever started it: a code agent, a script or a mistyped `rm -rf`.
It reads neither the commands nor the tool that runs them. It only watches what happens in the kernel: a small eBPF program counts deletions per user, and when the count reaches the threshold within one second, it sends `SIGSTOP` to the deleting process, from the kernel and without waiting for the daemon.
A daemon then stops the rest of the chain, shows a notification with the **last deleted file** and a **Resume** button and a **Kill** button, then applies the answer.

**Version 0.0.1**, the first, came out in early December 2026, and **0.4.0** is the latest. In between came the service without root, the Debian package, the last deleted file in the notification, the `allow` command and the `--ignore-dir` option. The code is on [github.com/20syldev/fsward](https://github.com/20syldev/fsward) and the package on [crates.io](https://crates.io/crates/fsward).

## Why this project? {#why}

A code agent that runs a recursive deletion in the wrong place can lose thousands of files in a few seconds. Watching commands is not enough: there are many forms of them (`rm`, `find -delete`, `xargs rm`, a script, a build tool).
fsward attacks the problem from the other end: whatever the command, what matters is the **number of files that disappear per second**. A runaway `rm -rf` deletes thousands, normal activity deletes few.

It limits the damage, it does not undo it: files deleted before the pause are lost. With the throwaway `bpftrace` prototype used for the first measurements, an `rm -rf` of 3000 files with a threshold of 500 stopped right away, with 2500 files still there (see below).

## How it works {#how}

- **The kernel counts** — the eBPF program is attached to the `unlinkat`, `unlink` and `rmdir` system calls. It keeps a counter per user and per window (by default 1000 deletions in 1000 ms, for users with an ID of 1000 or above)
- **It stops on the spot** — at the threshold, it sends `SIGSTOP` to the process making that deletion and drops an event, with the deleted path, in a ring buffer. Nothing waits for a userspace program, so the process is stopped at the threshold, give or take a few deletions (the counter is not atomic across processors)
- **The daemon takes over** — a moment later it stops the other processes of the same group and the same user (which is what `find | xargs rm` is made of), except the session leader, like a shell or a terminal, shows the notification and waits for an answer. A process in the first group of its session, which on a desktop is the whole session, is stopped alone
- **The last deletion** — the notification, the logs and `fsward status` show the file whose deletion reached the threshold, enough to tell a build directory from your documents. It is one file of the batch, not the list of what was deleted
- **Resume**, on the notification, continues all the stopped processes and leaves a grace period (30 s by default) during which the user's deletions are not counted, so that an intended `rm -rf node_modules` goes through
- **Kill** kills them

Typing `fsward resume` in a terminal also continues the processes, but without a grace period: any program can run it, so they are stopped again after as many deletions. `sudo fsward resume` gives it, which is useful on a machine without notifications.
A pause also ends when its timeout has elapsed or when all its processes have disappeared: a tool that runs commands can destroy one as soon as its call returns, and the daemon notices within 2 s. The notification closes with the pause, whoever answered.
When the daemon stops, it continues everything it had paused, and if it dies without doing so, `fsward release` continues what it left behind.

## Thresholds {#defaults}

The default threshold comes from measurements on a single machine (Linux Mint, kernel 6.8), with a throwaway `bpftrace` prototype:

| Measurement                                      | Result                                |
| ------------------------------------------------ | ------------------------------------- |
| `rm -rf` of 3000 files with a pause at 500       | stopped right away, 2500 files remain |
| Cost of counting over 100000 deletions (one run) | 5.10 s without, 5.52 s with (+8%)     |
| Background deletions outside builds              | about 200 per second at most          |
| A Next.js build                                  | 522 per second, once                  |
| `xargs -n 50 rm`, counted per process / per user | not caught / caught                   |

The count is **per user** and not per process, because `xargs -n 50 rm` starts a new `rm` every 50 files and would never reach the threshold otherwise.
Some tools still go over 1000 per second: a test suite that deletes its 10000 temporary files at once did it in about 1.5 s, and that looks exactly like a runaway `rm`. No threshold separates them, hence `--dry-run`, which shows what would be paused on your own machine before trusting the default, and `--ignore-dir` for the directories you delete without thinking about it.

## Usage {#usage}

The daemon loads the kernel program and runs as a service (see below), or by hand:

```bash
sudo fsward run --object /usr/local/lib/fsward/fsward-ebpf
```

- **`--threshold`, `--window-ms`, `--min-uid`** — the threshold (1000), the window (1000 ms) and the lowest user ID watched (1000)
- **`--grace-s`** — the grace period after the Resume button (30 s)
- **`--timeout-s` and `--on-timeout`** — the timeout of a pause with no answer (0, never) and what happens next, `resume` or `kill`
- **`--no-group`** — only pauses the process that crossed the threshold
- **`--dry-run`** — stops nothing and writes to the logs what would have been paused, with the share of the deletions made by the process itself and the file it was deleting
- **`--ignore-dir`** — the names of directories whose contents are not counted
- **`--no-notify` and `--tty`** — without a notification, or with a message also written to the terminal of the stopped processes

From any terminal of the same user, when something is paused:

```bash
fsward status          # what is paused
fsward resume 12345    # let it continue, until the next threshold
fsward kill 12345      # kill it, along with the processes paused with it
```

Before a big cleanup you know about, you allow it instead of being stopped in the middle:

```bash
fsward allow 2m && rm -rf node_modules   # 90s, 5m... 15m at most
fsward allow off                         # protected again, without waiting
```

`allow` does nothing on its own: a notification asks to confirm and says which programs asked, so running the command is not enough for a code agent. Without a click on Allow within 60 s, the command fails, which makes the `&&` safe. As long as the authorization lasts, **nothing** the user deletes is counted, in any program, and `fsward status` gives the remaining time.

The control socket is open to everyone, but the daemon asks the kernel who is calling and only lets the owner of the stopped processes (or root) answer. Without a daemon, `resume` and `kill` simply send the signal.
The language of the notification and of the command replies, errors included, follows the locale (French or English) or `FSWARD_LANG`. The logs stay in English, and so does whatever a command writes outside a terminal, like `fsward release` run by the service.

## Ignored directories {#ignored}

Some directories are deleted all the time and cost nothing to rebuild. `--ignore-dir` takes their names, separated by commas: what is inside a directory of that exact name, at any depth, is not counted, but the directory itself is. The daemon ignores nothing until asked, but the Debian package asks for you: a browser empties its cache at once, and a tool that pauses the browser at its first cleanup does not stay installed. Its list is `node_modules`, `.next`, `Code Cache`, `GPUCache`, `Cache` and `cache2`, and can be changed in `/etc/default/fsward`.

It is not free, and the limits are written down:

- **Nothing is counted anymore under these names** — no pause, no notification, no log line, and any program of yours can move files there before deleting them
- **A small project no longer stops** — the window does not stretch, and a project that has fewer files outside the ignored directories than the threshold is deleted without a pause
- **A name says nothing about the contents** — `dist` or `build` sometimes contain files you wrote yourself
- **Each deletion costs more** — in virtual machines on `tmpfs`, an `rm -rf` of 200000 files took 30 to 60% longer with the option
- **It needs more from the kernel** — BTF, `CONFIG_KPROBE_EVENTS` and `CONFIG_SECURITY_PATH`; when the names cannot be applied, the daemon says so in the logs and counts everything as without the option

In return, with the option the kernel counts at the moment it removes the entry, which also catches deletions made through `io_uring` or by 32-bit programs, which escape the counting without it.

## Installation {#install}

On Debian, Ubuntu and Linux Mint, the `.deb` of the [latest release](https://github.com/20syldev/fsward/releases/latest) puts the daemon in `/usr/bin`, the kernel program in `/usr/lib/fsward` and the service in place, then starts it:

```bash
sha256sum -c fsward_0.4.0_amd64.deb.sha256
sudo apt install ./fsward_0.4.0_amd64.deb
```

Installing a newer package restarts the service, and removing it stops it first, which continues what it had paused. On other distributions, the release archive contains a static daemon for Linux x86_64, the kernel program and the service file:

```bash
sha256sum -c fsward-0.4.0-x86_64-linux.tar.gz.sha256
tar -xzf fsward-0.4.0-x86_64-linux.tar.gz
cd fsward-0.4.0-x86_64-linux
sudo install -m 755 fsward /usr/local/bin/fsward
sudo install -D -m 644 fsward-ebpf /usr/local/lib/fsward/fsward-ebpf
sudo install -m 644 fsward.service /etc/systemd/system/fsward.service
sudo systemctl daemon-reload
sudo systemctl enable --now fsward
```

`cargo install fsward` only installs the daemon: the kernel program is not part of the package, you have to take it from the release or build it.

The service **does not run as root**: `DynamicUser=yes` gives it a throwaway user, and it only keeps the capabilities it needs (`CAP_BPF`, `CAP_PERFMON`, `CAP_DAC_READ_SEARCH`, `CAP_KILL`, `CAP_SYS_PTRACE`, and `CAP_SETUID` and `CAP_SETGID` for the notification). They are all dropped before the notification program starts under your identity. `ExecStopPost` runs `fsward release`, so a crash leaves nothing frozen.
It needs Linux 5.8 or newer (for the BPF ring buffer), and for the notification `notify-send` 0.8 or newer, `setpriv`, `stdbuf` and `gdbus`. On some older kernels, when `kernel.perf_event_paranoid` is 4, the service refuses to start: the README gives the example of an Ubuntu 6.8.0-38 kernel where updating is enough.

## The limits {#limits}

fsward is a safety net against accidents, not a defense against a process that wants to get around it. Its limits are written in the README instead of hidden:

- **A slow deletion goes through** — `find -exec rm {} \;` removed 3000 files at about 240 per second, under a threshold of 500
- **An intended deletion stops too** — `rm -rf node_modules` is paused, nothing separates it from a mistake, except you or an ignored name
- **The grace period covers the whole user** — for 30 s after the Resume button, or for the length of an `allow`, nothing the user deletes is counted
- **`fsward resume` asks for nothing** — a program that resumes itself again and again still gets through, one threshold at a time, with a notification at each pause
- **The `allow` confirmation can be bypassed** — a program that simulates clicks or tampers with the notifications of your session gets away with it
- **The group can stop more than expected** — a shell script that runs its commands in its own group is stopped entirely, and an agent that does not give its commands a group is stopped with them
- **No exceptions per program** — only directories can be excluded from the count, by their name: the daemon only knows a path once the process is stopped, and a shell reports a stopped command even if it resumes right away, which would break `rm -rf build && make`
- **The path is in the logs** — readable by administrators, and visible in the process list by other users as long as the notification is open
- **Few machines tested** — Linux Mint, kernel 6.8, and Ubuntu virtual machines for `--ignore-dir`

## Tech stack {#tech}

The tool is written in **Rust** (2024 edition) with **aya** to load and drive the eBPF program, **tokio** for the event loop and **clap** for the command line. The repository holds three packages: `common` (the types shared between the kernel and the daemon) and `daemon` (the published package, with `common`) make up the main workspace, and `ebpf` is a separate workspace, because it targets `bpfel-unknown-none` and needs the nightly toolchain and `bpf-linker`.
Continuous integration runs `cargo fmt --check`, `cargo clippy -D warnings` and `cargo test`. When a release is published, a second workflow reruns these checks, verifies that the tag matches the version in `Cargo.toml`, publishes to crates.io and builds the archive and the Debian package.
The daemon is under the **MIT** license and the kernel program under **MIT OR GPL-2.0-only**.
