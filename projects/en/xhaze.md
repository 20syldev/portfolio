---
description: "A small, safe X11 screen locker: the screen blurs, the pointer becomes a padlock, you type your password."
longDescription: "Screen locker for X11 written in C: no prompt, no theme, no configuration file. The screen is blurred and the pointer becomes a padlock whose color tells you where you stand. It grabs the inputs before drawing anything, refuses to lock if it cannot hold every device, checks the password through PAM in a separate process so that a crash never unlocks, and adapts to any keyboard layout. It installs from a PPA on Ubuntu and Linux Mint."
tags: ["C", "X11", "PAM", "Security"]
---

## About {#about}

xhaze is a small screen locker for X11, with a simple idea: there is nothing to configure. You run `xhaze`, the screen is blurred and the pointer becomes a padlock, you type your password, you press Enter.

```bash
xhaze        # lock, blurred screen
xhaze -b     # lock, black screen
xhaze -t     # lock the inputs only, the screen stays visible
```

The padlock changes color: **white** when locked, **blue** while typing, **amber** during verification and **red** when the password is wrong. There is no input field, no text and no clock.
The project is released under the **BSD-3-Clause** license. Versions **0.1.0** and **0.2.0** came out in early December 2026, and 0.2.0 adds the blur. The code is at [github.com/20syldev/xhaze](https://github.com/20syldev/xhaze) and the package on the [PPA](https://launchpad.net/~20syldev/+archive/ubuntu/xhaze).

![Typing xhaze in a terminal: the screen blurs and the pointer becomes its padlock, white when locked, blue while typing, amber during verification, red when the password is wrong, then the screen unlocks and the prompt comes back](/images/projects/xhaze/hero)

## Why one more? {#why}

A screen locker is a program whose only mission is not to get it wrong: if it crashes, if it misses a keyboard or if it lets a key through, the screen is no longer locked. xhaze is written around what you expect from such a tool:

- **Inputs first** — it grabs the inputs before drawing anything, and **refuses to lock** (exit code 1) when a device cannot be grabbed, instead of leaving a fake lock
- **A crash never unlocks** — PAM runs in a short-lived child process for each attempt; if a module crashes or hangs (30 s limit), the attempt fails and the screen stays locked
- **Every device is held** — all keyboards and pointers, touchscreens and floating devices (XInput 2.2), including those plugged in while locked
- **No setuid** — the password is kept in locked memory (best effort: a warning is shown if locking fails) and wiped after each attempt, and core dumps are disabled
- **Small** — about 2000 lines of C (comments included, about 1300 of code), depending only on xcb, xkbcommon and PAM

## The blur {#blur}

The blur is the part a screen locker is tempted to get wrong, because it has to capture the screen. xhaze does it in this order: the inputs are grabbed first, then **a separate process** takes the image and blurs it. If it fails or takes more than a second, the screen is covered in black. xhaze never writes the image to disk. When the screen grows during the lock, the image is repeated to fill it.

The blur hides text of ordinary size, but you can still make out colors, the shape of windows and very large text: `-b` hides everything.

## The keyboard {#keyboard}

The password is typed as on the desktop, thanks to xkbcommon: AZERTY, dead keys (`^` then `e` gives `ê`) and AltGr (`€`) work, so a password with accents or symbols goes through. `Backspace` erases the last character, `Esc` or `Ctrl+U` erases everything. Layout changes during the lock are followed.

## Installation {#install}

From the [PPA](https://launchpad.net/~20syldev/+archive/ubuntu/xhaze), on Ubuntu 22.04, 24.04 and 26.04 and on Linux Mint 21 and 22, on amd64 and arm64:

```bash
sudo add-apt-repository ppa:20syldev/xhaze
sudo apt update
sudo apt install xhaze
```

The package installs the program, the man page, the bash completion and the PAM service `/etc/pam.d/xhaze`. xhaze **refuses to start without this file**, so that a missing file can never lock you out.
You can also build it (`make` then `sudo make install`); on Arch or Fedora, you need to replace the contents of `pam/xhaze` with `auth include system-auth`.

To lock on idle and before suspend, it works with `xss-lock`, including its sleep delay: the inhibitor is only released once the screen is locked.

```bash
xss-lock --transfer-sleep-lock -- xhaze
```

While testing a compiled build, the README advises keeping a way out: `( sleep 60; pkill -x xhaze ) & ./xhaze`.

## The limits {#limits}

xhaze says what it does not do, like its man page:

- **The blur is not a mask** — colors, the shape of windows and very large text can still be made out, hence `-b`
- **A process of the same user can kill it** — as with any X11 locker, and you can switch to another virtual terminal; to end the session if xhaze dies, run it with `xhaze || loginctl terminate-session "$XDG_SESSION_ID"`
- **Raw events stay readable** — any X client can read the XInput 2 input events, which is an X11 limitation
- **`-t` lets you see everything** — notifications and open windows can be read over your shoulder

## Tech stack {#tech}

The program is written in **C**, with **xcb** to talk to X11, **xkbcommon** for keyboards and **PAM** for the password, and is built with a plain `make`. It is split into modules (`auth`, `keys`, `lock`, `blur`, `render` and the entry point) and ships a man page and a bash completion.
The tests come in two kinds: unit tests of the keyboard layouts and the blur, then integration tests on a private Xvfb display with a test PAM service, which cover a wrong password, a PAM process that crashes, signals, device plugging, layout changes, editing keys, a refused grab, what each mode leaves on screen, and a blur process that dies, hangs or fails. The unit tests and the binary tested by the integration are built with AddressSanitizer and UndefinedBehaviorSanitizer, and continuous integration runs them on every push to master and every pull request.
The package is built for the PPA on Launchpad, for each of the supported Ubuntu series.
