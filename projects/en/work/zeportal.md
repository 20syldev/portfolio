---
description: "Portal centralizing ZENETYS tools and web demos, with a built-in viewer."
longDescription: "Next.js portal centralizing the web tools and demos of ZENETYS. Each tool opens in a built-in iframe viewer or in a new tab depending on its type, with a JSON-configurable registry, a bilingual FR/EN interface and a light/dark theme."
---

## About {#about}

Zenetys Tools is the portal that centralizes the web tools and demos of [ZENETYS](https://www.zenetys.com), available at [tools.zenetys.com](https://tools.zenetys.com).
It brings the in-house applications together in one place — ZPKI, HYOAI, Ztable and others. Each tool opens in a viewer built into the portal or in a new tab, depending on its type.
I completely rebuilt its interface by migrating it from **Vue.js to Next.js**.

![Zenetys Tools home page, with the tools as cards and the HYOAI description expanded](/images/projects/zeportal/home.webp)

## The rework {#rework}

The original version of the portal was built on Vue.js. I started it over from scratch to rebuild it on a modern **Next.js** base:

- complete migration of the build tooling from Vue to Next.js
- new interface built with the App Router, shadcn/ui and Tailwind CSS v4
- fully static export, served behind a reverse proxy on the same origin as the tools

The goal was a fast portal, visually consistent with the other projects, and easy to evolve.

## Tool registry {#registry}

The tools are declared in a `config.json` file served as is at the root of the site.
Each entry describes a tool:

- **`name`** and **`icon`** — the displayed name and an icon from the internal registry
- **`url`** and **`type`** — the target and the opening mode (`iframe` or `window`)
- localized **`description`** (`fr` / `en`), with an optional **`longDescription`** revealed on prolonged hover or long press on mobile
- **`tags`** — to categorize the tool

The file is fetched at runtime: editing an existing tool is reflected **without a rebuild**. Adding a new `iframe` tool does require a rebuild, though, because its viewer page `/tool/<slug>` is pre-rendered at build time.

## Built-in viewer {#viewer}

Two opening modes coexist depending on the tool's `type`:

- **`iframe`** — the tool is displayed in a **viewer built into** the portal (`/tool/<slug>`), with the navigation panel on the left, without leaving the site. This is the case for ZPKI or HYOAI, served from the same origin.
- **`window`** — the tool simply opens in a **new tab**.

## Interface {#ui}

The interface is **bilingual** (French / English) through next-intl on the client side, with a **light, dark or system** theme managed by next-themes.
The interactions are polished: hover intent detection, long press on touch screens, full-screen mode, and accessible shadcn/ui components built on Radix primitives.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19** and **strict TypeScript**, the portal uses **Tailwind CSS v4** (semantic tokens in `globals.css`), **shadcn/ui** (new-york, Radix primitives), lucide-react, next-intl and next-themes.
