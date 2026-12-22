---
description: "My server at home: public services, private tools behind a VPN and a custom console."
longDescription: "A Beelink SER mini PC running Debian that hosts my APIs, my CDN and my private tools with Docker Compose: public access through a Cloudflare tunnel, private access over WireGuard, HAProxy with private certificates, DNS filtering with Blocky, encrypted off-site backups, alerts on the phone and a console built for it. The machine is described by versioned scripts that are used to rebuild it."
tags: ["Debian", "WireGuard", "HAProxy", "Self-hosting"]
---

## About {#about}

The **Home Lab** is my personal server: a mini PC at home that runs, around the clock, services open to everyone and tools reserved for my devices.
Its configuration and its console live in private repositories: this page presents the tools chosen and the role of each one.

![The asteria map: access through the Cloudflare tunnel and the WireGuard VPN, the server and its services, the public and private addresses (invented data)](/images/projects/homelab/map)

## Hardware and system {#hardware}

- **Machine**: a **Beelink SER** mini PC, with an AMD Ryzen 7 6800U processor (8 cores, 16 threads), 24 GB of LPDDR5 memory and a 512 GB NVMe SSD
- **System**: **Debian 13** (trixie), with automatic security updates
- **Containers**: the services run with **Docker Compose**, each with its own configuration file

## Network and access {#network}

Two paths lead to the server, depending on whether a service is public or private.

- **Public services**: they go through a **Cloudflare tunnel** (`cloudflared`), which the server itself opens towards Cloudflare, so visitors never connect to the house directly
- **Private services**: they can only be reached through the **WireGuard VPN**
- **Reverse proxy**: **HAProxy** sends each private name to its service, over HTTPS
- **Certificates**: a private certificate authority, limited to the internal domain, issues the certificates and renews them on its own
- **DNS**: **Blocky** answers the internal names and, for the devices that send it their queries over the VPN, blocks ads and trackers with the HaGeZi lists, then forwards the rest over encrypted DNS

## Deployments {#deploy}

Most of my applications are built into Docker images by **GitHub Actions**.
The server checks every minute for a new one, recreates the container and checks its health: if the new version does not start properly, the previous one is put back.
Static sites are created, edited and put online straight from the console, on the private network.

## Backups and restore {#backups}

Every night, **restic** sends the applications, their data and the settings of the machine to S3-compatible storage, away from home. The files of the Drive are not backed up.

- **Encryption**: everything is encrypted before it leaves, the storage sees nothing
- **Databases**: consistent copies of the SQLite and MariaDB databases are made before the upload, since a file read while an application writes it may be unusable
- **Retention**: 7 days, 4 weeks, 6 months and 10 years
- **Restore**: the database copies were retrieved from the remote storage on December 12, 2026, and the integrity of each one was checked
- **Secrets**: passwords, tokens and keys are never in the repositories
- **Git mirror**: **Forgejo**, a forge reserved for my devices, keeps a mirror of my GitHub repositories, updated every day and compared with the original

## Alerts and monitoring {#monitoring}

- **ntfy**, self-hosted, sends the alerts to my phone: a failed backup or deployment, a certificate that does not renew, a Git mirror falling behind
- **Prometheus** keeps the history of the measurements (availability, processor, memory, temperature, network), which the console shows over 24 hours and 30 days
- **A snapshot of the host**, written every 15 seconds, gives the console the state of the containers and services

## The asteria console {#console}

**asteria** is the console I built for this server, reachable only through the VPN. Its interface is in French.

![The asteria overview: the state of the elements and the incidents of the last 30 days (invented data)](/images/projects/homelab/overview)

- **Overview, element pages and map**: one page per element, with its measurements and events, and a map you can rearrange
- **Journal and filtering**: the events of the server and the work of the DNS filter
- **Actions**: restart, redeploy or go back to the previous version, from a closed list of actions run by a separate program on the host
- **Sites**: create, edit and put online static sites on the private network
- **Drive and files**: pass a file from the phone to the PC, and browse files in read-only mode
- **Deadlines**: the dates not to miss, with their reminders on the phone
- **MCP server**: read-only, it lets an AI assistant read the state of the console

![The server page in asteria: availability over 30 days, processor, memory and network (invented data)](/images/projects/homelab/server)

The interface is written with **Next.js 16** and **React 19** in strict TypeScript, with Tailwind CSS 4, and exported as a static site.
The API uses **Fastify 5** and **zod**, without a database, shares its types with the interface and pushes changes to it live with Server-Sent Events.

## Rebuilding the machine {#rebuild}

A private repository, versioned since November 2026, holds the recipe of the server: about fifty numbered shell scripts, in the order they are run, with the Compose files and the configurations of the services.

- The scripts check what exists before acting and most of them can safely be run again
- Delicate changes keep a copy of what they replace and roll back on failure
- Several installations are first rehearsed with fake `docker`, `curl` or `systemctl` commands, before touching the machine
