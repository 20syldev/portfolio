---
description: "A versioned CDN server, as a command line and as a library, that serves my scripts, packages and configurations."
longDescription: "Versioned CDN server built in strict TypeScript with Node.js 24, published on npm and used for my personal CDN. It serves Bash scripts, NPM packages and shared configurations from a folder of frozen versions, with their SHA-256 checksums, a reproducible .tar.gz archive and, optionally, pages for browsers, with no database."
---

## About {#about}

Dropr is a versioned CDN server, built in **TypeScript** with **Node.js** and published on npm as `dropr`. My personal CDN is its production instance, hosted **24/7** on [dropr.sylvain.sh](https://dropr.sylvain.sh).
It stores, versions and serves my Bash scripts, my NPM packages and my shared configuration files, to make them accessible anywhere, at any time.
Each published version is frozen and served as is, with its **SHA-256** checksums and a `.tar.gz` archive.
The server reads the versions folder only once at startup and needs no database.
The project used to be called **CDN**: the old address cdn.sylvain.sh now redirects to dropr.sylvain.sh.

## Hosted packages {#packages}

**Bash scripts:**

- [`gft`](https://github.com/20syldev/gft) — GitHub Fetch Tool, download of GitHub releases without authentication ([docs](/en/help/linux/gft))

```bash
curl -fsSL https://dropr.sylvain.sh/bash/gft@latest/install.sh | bash
```

- [`mn`](https://github.com/20syldev/mn) — Interactive terminal menu for SSH, repos, aliases and functions ([docs](/en/help/linux/mn))

```bash
curl -fsSL https://dropr.sylvain.sh/bash/mn@latest/install.sh | bash
```

- [`tote`](/en/project/tote) — Successor to mn written in Go: the install script is published here, the binary and its signature remaining on GitHub Releases

```bash
curl -fsSL https://dropr.sylvain.sh/bash/tote@latest/install.sh | sh
```

**NPM packages:**

- [`@moxon/api`](https://npmjs.com/package/@moxon/api) — Package of [Moxon](/en/project/moxon), served under `/npm/moxon`
- [`@20syldev/api`](https://npmjs.com/package/@20syldev/api) — Former name of Moxon, kept under `/npm/api` and marked as deprecated in favor of `/npm/moxon` ([docs](/en/help/packages/api))
- [`@20syldev/logger.ts`](https://npmjs.com/package/@20syldev/logger.ts) — Minimalist logger for Node.js, with structured JSON logs ([docs](/en/help/packages/logger))
- [`@20syldev/minify.js`](https://npmjs.com/package/@20syldev/minify.js) — JavaScript code minifier working from a string, a file or a URL ([docs](/en/help/packages/minify))
- [`wrkit`](https://npmjs.com/package/wrkit) — Self-hosted utility Discord bot: passwords, QR codes, conversions, hashes and cron

**Configuration files:**

- [`tsconfig`](https://dropr.sylvain.sh/config/tsconfig@latest) — Shared TypeScript configuration
- [`eslint`](https://dropr.sylvain.sh/config/eslint@latest) — Shared ESLint (flat config) configuration
- [`prettier`](https://dropr.sylvain.sh/config/prettier@latest) — Shared Prettier configuration

![The home page of dropr.sylvain.sh: the eleven packages served, sorted by type (bash, config, npm), with their latest version](/images/projects/dropr/packages)

## Usage {#usage}

Each file is available through a versioned URL of the form `/<type>/<project>@<version>/<file>`:

```bash
curl -O https://dropr.sylvain.sh/bash/gft@latest/gft              # a file
curl https://dropr.sylvain.sh/bash/gft@1.1.0                      # the files of a version, with their size
curl "https://dropr.sylvain.sh/bash/gft@1.1.0?checksums"          # their SHA-256 checksums
curl -OJ https://dropr.sylvain.sh/download/bash/gft@1.1.0         # the whole version, as gft-1.1.0.tar.gz
```

![Dropr on the command line on a demo folder: check, server start, then the SHA-256 checksums and the archive of a version requested with curl (fictional data)](/images/projects/dropr/usage)

**Main features:**

- **Partial resolution** — `@latest` and partial versions such as `@6` or `@6.1` point to the latest stable version; a pre-release is only chosen if no stable version matches, or by its exact number (`@6.0.0-pre`)
- **Tailored caching** — the files of an exact version are cached for a year as immutable, those reached through `@latest` or a partial version for only 5 minutes, since they follow the next release
- **Conditional requests** — a strong `ETag` (the SHA-256 of the bytes), conditional requests, `Range` and `HEAD` as described by RFC 9110
- **Real content types** — each file is served with the type of its extension (`application/json`, `text/javascript`…) and `nosniff`, and as plain text otherwise, which makes scripts without an extension display in the browser
- **Listings, checksums and archives** — JSON listings of each type, project, version and folder with the file sizes, SHA-256 checksums of a version (`?checksums`) and `.tar.gz` archive (`?download` or `/download/...`)
- **Changelog and search** — history of the versions of a project with their release dates, search by name or by type, description of the routes (`/manifest`) and server status (`/health`)
- **Deprecated projects** — a replaced project (a `.deprecated.json` file next to its versions) stays reachable at its old address, with all its versions: each of its responses carries a `Deprecation` header and a `Link` to its successor
- **Open and limited access** — CORS open to all origins, with a per-client limit and a global limit (by default 100 requests per 10-second window for one client) that answers `429` with `Retry-After`
- **A single error shape** — every error that the server answers itself is a JSON body (`status`, `error`, `message`)

## Pages for browsers {#pages}

With the `"ui": true` option, a browser receives a page where any other client receives JSON, at the same address. The server reads the `Accept` header: a page is only sent if `text/html` is requested with a higher quality than `application/json`, so `curl`, `fetch()` and scripts keep the JSON they have always had.

- **Pages** — the packages by type, a project with its versions, its usage guide, its possible deprecation and the README of the latest one, a version with its files, its archive and its checksums, and a search
- **Homemade Markdown** — the README of a version is rendered by a Markdown renderer written for the project, which writes raw HTML out as text, removes comments and only follows `http`, `https` and `mailto` links
- **Appearance** — a `ui` object sets an accent color, a logo and a favicon; the accent colors the buttons and the focus ring, and links get the closest shade that stays readable at 4.5:1 on both the light and the dark theme
- **Built-in documentation** — with `"ui": { "docs": true }`, the instance serves Dropr's docs (overview, configuration, routes) at `/-/docs`, with its accent, its logo and its favicon; the path starts with a dash, which neither a type nor a project can carry, so it hides no package, and these pages have no JSON form: every client receives the page
- **Restraint** — each page is a single document with its style inlined, with no script or font, and its `Content-Security-Policy` only lets it load its own style, the images of a README and the link to the search

![A version of gft (1.3.0): its files with their size, the archive and the checksums, then the beginning of the README rendered by the homemade Markdown renderer](/images/projects/dropr/version)

![A deprecated project, here the former @20syldev/api: the deprecation notice points to its successor Moxon, and all its versions remain reachable](/images/projects/dropr/deprecated)

## Command line and library {#cli}

```bash
dropr serve [config] [--port 4000] [--packages ./packages] [--index file]
dropr check [config] [--packages ./packages]
dropr index [config] [--packages ./packages] [--out file]
```

- **`serve`** — indexes the packages and listens, or serves an index that was already written with `--index` (the server then refuses to start if a file of the index is missing or has changed size)
- **`check`** — reports what the server would ignore, without listening
- **`index`** — prints the package index as JSON, or writes it with `--out`, with the same bytes for the same tree
- **Library** — `createApp` plugs the server into `node:http`, and `createHandler` answers a `fetch` `Request` with a `Response`, which makes it possible to serve a worker or to test without a network
- **Without Node** — `dropr/core` imports no Node module, checked by a dedicated TypeScript configuration and run in a context that only has the web globals: only the folder scanning, the file reading and the command line depend on Node

## Architecture {#architecture}

Dropr is built in **strict TypeScript** (ESM) with **Node.js 24** or newer, and is organized around an index built at startup:

- `packages/` — published versions, sorted under `packages/<type>/<project>/<version>/`, each project carrying a `.versions.json` with the date of each version
- `src/core/` — core with no Node API, exported as `dropr/core`: routing and responses (including the rate limiter from @moxon/limiter) in `http/`, pages, theme and the Markdown renderer in `pages/`, versions, checksums, tar archives and MIME types in `packages/`
- `docs/` — Dropr's docs in Markdown, which `scripts/docs.ts` turns into a generated (untracked) module before the build, the checks and the tests, so that the core, which reads no disk, embeds them too
- `src/node/` and `src/cli/` — Node adapter (folder scanning, file reading, startup and configuration) and command line, the shared types living in `src/types/`

Files are only served from their version folder: a symbolic link is only followed if its target stays inside.
Archives are generated in JavaScript, with sorted entries dated with the release date of the version: the same version therefore produces exactly the same bytes at every deployment.
The project has only two dependencies, [@moxon/limiter](https://github.com/moxondev/limiter) and [@20syldev/logger.ts](https://github.com/20syldev/logger.ts), more than 900 tests, and it is released under the **BSD 3-Clause** license.
