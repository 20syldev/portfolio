---
description: "Self-hosted utility Discord bot: passwords, QR codes, conversions, hashes, cron and more."
longDescription: "Self-hosted utility Discord bot: it generates a password or a QR code, converts a unit, computes a hash or tells when a cron expression runs next, one slash command away. Built in TypeScript with Discord.js, it relies on Moxon and needs no external service."
---

## About {#about}

WrkIT is a utility Discord bot that you host yourself. It generates a password or a QR code, converts a unit, computes a hash or tells when a cron expression runs next.
It does not manage the server: it simply answers its commands.

Born for the BTS SIO class, it was entirely rethought in version 3.0: the utilities come from [Moxon](/en/project/moxon) and run inside the bot itself, with no external service and no API key.
All it needs is your own Discord application, and the bot can be used as it is or serve as a base for another one.

## Features {#features}

WrkIT brings together thirteen commands, each one slash command away:

- `/avatar`: a unique avatar generated from some text (identicon or pixel)
- `/calc`: the result of a math expression
- `/color`: a color as HEX, RGB, HSL, HSV, HWB and CMYK, random if none is given
- `/convert`: the conversion of a value between temperature, length, weight, data and speed
- `/cron`: the explanation of a cron expression and the list of its next runs
- `/dice`: a dice roll with the `NdX+M` notation
- `/embed`: the creation of a custom embed
- `/encode`: encoding and decoding in Base64, URL, Morse, binary, ROT13 or Caesar
- `/hash`: the hash of some text (SHA-256, SHA-512, MD5, SHA3, BLAKE2b...)
- `/password`: a password or a passphrase, visible only to you
- `/ping`: the latency of the bot
- `/qrcode`: a QR code from some text or a link
- `/uuid`: one or several UUID v4

The bot follows the language of Discord: with Discord set to French, `/color` shows up as `/couleur` and the answers are in French, any other language getting English.
Global commands can also be installed on a user account, to use them in direct messages and on any server.

## Creation {#creation}

Each command fits in a single file of `src/commands/`, with its definition in English, its French translations next to it and a reply built from a Moxon utility: adding your own means adding a file.

The bot is built in **TypeScript** with **Node.js** 22.12 or later, and uses the **Discord.js** library to communicate with the Discord API.
It exposes a `/health` endpoint that answers 503 once the connection to Discord has been lost for more than a minute, and it exits when Discord refuses it for good, so it can be run with a restart policy.

A Docker image is published on every change to `master`, and the bot can also be started from a clone:

```bash
docker run -d --name wrkit --restart unless-stopped --env-file .env -p 127.0.0.1:4000:4000 ghcr.io/20syldev/wrkit:master

git clone https://github.com/20syldev/WrkIT.git
cp .env.example .env    # then fill it in (CLIENT_ID and TOKEN at least)
npm install
npm run build:start     # build, then start the bot
```
