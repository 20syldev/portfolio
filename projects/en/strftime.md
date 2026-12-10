---
description: "Interactive strftime format builder with C, Python and Ruby compatibility."
longDescription: "Interactive strftime format builder developed with Next.js 16, React 19 and Tailwind CSS 4. Homemade strftime engine in TypeScript, plain-language explanations and C / glibc, Python and Ruby compatibility for each of the 48 directives."
---

## About {#about}

strftime is an interactive date format builder, available at [strftime.sylvain.sh](https://strftime.sylvain.sh).
It lets you visually assemble a `strftime` format string, understand each directive in plain language and check its compatibility across the C, Python and Ruby dialects.
Everything runs in the browser, with no account or server.

## What is strftime? {#what}

`strftime` is the historical date formatting function, found in C, Python, Ruby, Shell and many other languages.
It turns a date into text using directives such as `%Y` (year), `%m` (month) or `%H` (hour) — for example `%Y-%m-%d` produces `2026-07-15`.
The problem: these directives vary from one language to another, and it is easy to get them wrong. strftime makes all this vocabulary visual and verifiable.

## Features {#features}

The tool covers the whole cycle of building a format:

- **Bidirectional builder** — a free text field tokenized live, with clickable pieces, reorderable by drag and drop, and editable literal text
- **Educational popover** on each piece: description, live value, value range, compatibility per dialect, and controls for padding (`-`, `_`, `0`), case (`^`, `#`) and minimum width
- **Real-time preview** — live clock or custom date, selectable rendering locale (C/POSIX, browser, fifteen locales), and copying of the format, the result or a shareable link (`?f=`)
- **Palette of 48 directives** sorted by category, filterable by dialect, with full-text search and a command palette (`Ctrl K`)
- **Detection from an example** — paste a date (ISO, RFC 2822, US/EU, localized month and day names) to infer its format and load it into the builder
- **Code generation** — ready-to-paste snippets for Python, Ruby, Shell, C, Go and JavaScript, each with its portability caveats
- **Portability linter** — warnings per piece and a summary per format whenever a directive is not portable across C / glibc, Python and Ruby
- **Saved formats** — a personal library in `localStorage` with renaming, deletion (with undo) and JSON import/export

![A format built in the text field becomes colored pieces with their live value, a portability bar summarizes the C, Python and Ruby compatibility, and the preview shows the result in French](/images/projects/strftime/builder)

![Clicking a piece opens its explanation: live value, range, compatibility per dialect, then padding, case and minimum width settings](/images/projects/strftime/popover)

## The homemade engine {#engine}

The core of strftime is a **`strftime` engine written from scratch in TypeScript** (`src/lib/strftime.ts`).
It implements the glibc dialect as well as the Ruby (`%L`, `%N`, `%v`, `%+`, `%::z`) and Python (`%f`) extensions, handles the C locale and other locales through `Intl`, and is **verified byte for byte** against the `date` command (glibc) across several time zones.
The directive catalog was checked against `man 3 strftime`, Python's format code table and Ruby's `strftime` reference.

## Multilingual and design {#design}

The interface is available in **French, English and Spanish** (next-intl, served at `/`, `/fr/` and `/es/`), with a light/dark theme (next-themes).
The style is **entirely driven by the tokens** of `globals.css`, with an arcade loader and a custom scrollbar.
Keyboard shortcuts speed up navigation: `Ctrl K` (search), `Alt+L` (language) and `Alt+T` (theme).

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19** and **strict TypeScript**, the app uses **Tailwind CSS v4**, **shadcn/ui** (new-york, Radix primitives), next-intl, next-themes, dnd-kit, cmdk, sonner and lucide-react.
