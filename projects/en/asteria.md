---
description: "The console of my home server: live status, network map, DNS filtering, files and deadlines."
longDescription: "A private console built for my Home Lab: one sentence that says whether everything works, a map of the network, a journal, DNS filtering, a Drive, static sites, deadlines and a chat without a language model that answers about the server, in writing or by voice. Next.js interface, Fastify API without a database, all of it reachable only over the VPN."
tags: ["Monitoring", "TypeScript", "Fastify", "MCP"]
---

## About {#about}

**asteria** is the console I built for my [Home Lab](/en/project/homelab/). It answers one question first: does everything work?
It can only be reached over the VPN and its repository is private. Its interface is in French, and the screenshots on this page show invented data.

![The asteria overview: a sentence saying that everything works, the incidents of the last 30 days and the current measurements (invented data)](/images/projects/asteria/overview)

## Seeing the state of the server {#status}

- **Overview**: one sentence says whether everything works and what needs a look, with the incidents of the last 30 days
- **Element pages**: every element of the network has its page, with its state, its measurements over 24 hours and 30 days and its events
- **Map**: three views, to see whether all is well, which road an address follows and where it breaks, or what stops answering if an element falls
- **Journal**: what happened to the server, told as stories rather than one line per change, a cut and what fell with it making a single one, with filters and a search
- **Watch**: every address the server serves is followed, and SSH logins as well as system updates are noted in the journal
- **Honest measurements**: changes arrive live, a missing measurement shows as missing, never as zero, and old data is announced as such

![The page of the server in asteria: time online, availability over 30 days, processor, memory and network (invented data)](/images/projects/asteria/server)

![The asteria map: public access through the Cloudflare tunnel, the devices linked over the WireGuard VPN to DNS filtering and HAProxy, and the public and private addresses (invented data)](/images/projects/homelab/map)

## Asking {#ask}

A chat takes questions in plain words. There is **no language model** behind it: it recognises known words, typos included, and answers in French with the figures the console already reads, drawings of the map, comparisons and rankings.

- **By voice**: the conversation can be spoken, speech is recognised on the server and the sound is neither sent to an outside service nor kept
- **Search**: a file of the Drive, a line of the journal or a name in the filter; it can also sum up the open page, the latest news of the server and its updates
- **Read only**: the chat refuses orders
- **Shared**: conversations are kept on the server, and what is written on one device shows up live on the others

![The asteria chat answering the question "Who is connected to the VPN?" with the list of devices and their presence during the day (invented data)](/images/projects/asteria/chat)

## DNS filtering {#filtering}

The filtering page shows what **Blocky** does: the share of blocked requests, the state of the lists and the detail per device.
A name can be blocked straight from the console, and every rule is checked once it is in place, then undone if the check fails.

![The filtering page of asteria: the share of blocked requests over 24 hours, the lists, the rules and the most blocked domains (invented data)](/images/projects/asteria/filtering)

## Files, sites and deadlines {#tools}

- **Drive**: pass a file from the phone to the PC for 1, 7 or 30 days, or keep it longer with a physical security key; a cut upload resumes where it stopped, and every change shows at once on the other devices
- **Explorer**: browse files read only, with secret values masked
- **Sites**: create small static sites on the private network, edit them in a code editor or upload a zip archive, preview, go back to a previous version
- **Deadlines**: the dates not to miss, by month or as an agenda, with their reminders on the phone, read-only external calendars and the expiry of certificates and tokens

![The deadlines of asteria in the month of January, with the next dates and the calendars (invented data)](/images/projects/asteria/deadlines)

The console installs like an app and can be driven from the keyboard with a search palette.
A read-only **MCP server** also lets an AI assistant read its state, without ever seeing the names the devices looked up.

## On the phone {#phone}

The console has its own layout on phones, where two protections can be turned on.

- **Lock**: the console only opens after a fingerprint or the screen code, and closes again when left unused
- **Approval**: actions approved with the security key on the computer, such as editing a configuration file, showing a secret or keeping a file for long, also wait for the phone to confirm them, or for a code

## Under the hood {#stack}

- **Interface**: **Next.js 16** and **React 19** in strict TypeScript, Tailwind CSS 4 and shadcn/ui, exported as static files
- **API**: **Fastify 5** and **zod**, without a database, sharing its types with the interface and pushing changes through Server-Sent Events
- **Rights**: the API runs no command, sensitive tasks go through small separate programs on the server
- **History**: the curves come from **Prometheus**
- **Voice**: a Python engine around sherpa-onnx, with the Parakeet TDT 0.6b Ultra model (Moondream and NVIDIA, CC-BY-4.0) and the Silero VAD voice detector (MIT)
- **Delivery**: **GitHub Actions** publishes the Docker images of the API and the voice engine, which the server updates on its own; the interface is sent by a deployment script
