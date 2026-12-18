---
description: "A Node.js/TypeScript package that ships its own REST API, to import or to host."
longDescription: "NPM package built in TypeScript with Node.js and Express, published as @moxon/api (formerly @20syldev/api). It works as a library of more than 40 modules or runs as a full REST server. api.moxon.dev is my own deployment of it, extended with a personal plugin."
---

## About {#about}

**Moxon** (`@moxon/api`) is first and foremost a **package**, built in **TypeScript** with **Node.js** and published on [NPM](https://www.npmjs.com/package/@moxon/api).
It used to be called `@20syldev/api`, whose last version is deprecated: to migrate, just run `npm uninstall @20syldev/api && npm install @moxon/api`, then rename the package in your imports (the existing subpaths are kept, and `@moxon/api/manifest` is added as of 6.1.0).
It can be used in two ways: as a **library** of more than 40 modules that you import as you need them, or as a **full REST server** that you run yourself.
[api.moxon.dev](https://api.moxon.dev) is therefore not Moxon itself: it is **my deployment** of this package, hosted 24/7 and open to everyone.
The full documentation is available on [moxon.dev](https://moxon.dev).

## A package, not an instance {#package}

All the published code is **generic**: no endpoint depends on my domains, my projects or my data.
What is specific to me lives in a **separate plugin**, loaded at startup only if it is present — and excluded from the NPM distribution.

In practice, there are two levels:

- **The package** ([`moxondev/api`](https://github.com/moxondev/api), published on NPM) — the modules, the versioned routes and the middlewares, compiled into `dist/`. This is what you install; the tests stay in the repository.
- **My deployment** (a private repository) — exactly the same code, plus a `src/plugins/` folder that adds my personal routes.

So installing the package never gives you my private endpoints, and I only have one extra folder to maintain: my deployment simply tracks the package's `master` branch with that folder added.

## What is a REST API? {#rest}

A **REST API** lets two applications communicate by exposing resources through fixed URLs and standard HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`).
This architectural style makes integration simple and accessible, with no complex configuration on the client side.

## Features {#features}

The package covers a wide range of areas, and almost every module can be used both as an import and over HTTP:

**Visual generation** — QR codes, barcodes, deterministic avatars, captchas, SVG placeholders, charts (bar, line, pie, donut) and the WCAG contrast of two colors.

![Six endpoints that answer with an image rather than JSON: QR code, barcode, deterministic avatar, captcha, bar chart and badge, each with the request that produced it. The API has no theme: the dark version is the same call with other color parameters](/images/projects/moxon/gallery)

**Mock data** — full profiles, Luhn-valid bank cards, postal addresses for 5 countries, usernames, license plates (France, Germany, Spain, Italy, United Kingdom) that are either impossible or plausible.

**Network utilities** — User-Agent and IP address (v4/v6) parsing, HTTP header inspection, GPS distance calculation (Haversine).

**Cryptography** — symmetric AES encryption with `scrypt` key derivation, asymmetric RSA-OAEP encryption, OTP codes compliant with RFC 4226/6238, JWT decoding, cryptographically random tokens (`crypto.randomInt` and `randomBytes`), passwords with entropy calculation, proof-of-work challenges.

**Math & data** — expression evaluation through a Pratt parser, matrix operations up to 20×20, multi-format encoding/decoding, case conversion, hashing, descriptive statistics, unit conversions.

**Real time** — temporary private chat and tic-tac-toe, playable entirely through the REST API.

The full list of modules and their parameters is available on [moxon.dev](https://moxon.dev).

## The two ways to use it {#usage}

One installation, two ways to use it.

**As a library** — import only the modules you need, without ever starting a server:

```bash
npm install @moxon/api
```

The package requires Node.js 22.12 or later.

```js
import { color, evaluate, symmetric } from "@moxon/api";

const { hex } = color();
const { result } = evaluate("sqrt(2) ^ 2 + pi", 4);
const { result: encrypted } = symmetric("encrypt", "texte", "une-cle-solide");
```

**As a server** — the same package ships its Express application: just import it to get all the endpoints locally, with the same rate limiting and the same public routes as on my instance.

```js
// server.mjs
import "@moxon/api/server";
```

```bash
node server.mjs
# API is running on
#     - http://127.0.0.1:3000
#     - http://localhost:3000
```

From a clone of the repository, `npm run build && npm start` does the same thing.

A Docker image is also published with every release (`ghcr.io/moxondev/api:latest`) and checks itself; behind a reverse proxy, `TRUSTED_PROXIES` says which address to trust so that the limits count the real clients.

The [integration guide](/en/help/packages/api) covers the installation, both uses and complete examples for the main modules.

## Architecture {#architecture}

The API is built in **strict TypeScript** with a modular architecture:

- `src/modules/` — one TypeScript file per endpoint, sorted by version (`v4/`, `v5/`, `v6/`), with `v6` reusing the `v5` modules and only adding `badge`, `contrast` and `plate`
- `src/endpoints/` — the 43 endpoints that answer in JSON and keep no state, declared as data contracts (parameters, example request), from which the HTTP route and the experimental `@moxon/api/manifest` manifest are derived (44 entries, because `levenshtein` changes method in `v6`); images, chat, tic-tac-toe and the captcha and proof-of-work verifications are not declared yet
- `src/middleware/` — CORS, rate limiting (on `@moxon/limiter`), logging, error handler
- `src/routes/` — routers split by HTTP method
- `src/config/` — pricing plans, route versioning, environment variables
- `src/storage/` — in-memory storage for the chat, tic-tac-toe and the hourly quota per IP address

Versions **v4, v5 and v6** are served side by side, with **v6** being the current version; versions v1 to v3 were removed with 6.0.0, released under the former name `@20syldev/api`.
v6 keeps the same modules as v5 but changes the HTTP contract: captcha in challenge mode by default, `levenshtein` as a `POST`, chat and tic-tac-toe identifiers passed in the request body, and no more `PATCH` or `DELETE` routes.
Every v6 failure also carries a stable, machine-readable `code` next to its description (`missing_parameter`, `invalid_token`, `rate_limit_burst`, `payload_too_large`...), while v4 and v5 keep their original answers.
The project includes a suite of **more than 7,000 tests** (unit + HTTP integration) using native `node:test`.

Finally, the `/latest` prefix redirects to the current version with a `307`, which preserves the method and the body of the request — so `POST` calls are redirected correctly, not just `GET`.

## The plugin system {#plugins}

At startup, `app.ts` tries to import `./plugins/index.js`: if the file exists, each router it exports is mounted on the application; otherwise, the API starts normally without asking for anything.

```ts
// src/plugins/index.ts — only present in my deployment
import { type Router } from "express";

import website from "./website.js";

const plugins: Router[] = [website];
export default plugins;
```

This mechanism is what lets you, from a clone or a fork of the repository, **add your own routes** without touching the project's modules, and lets me keep mine out of the published package — `dist/plugins/` is excluded through `.npmignore`.

## My deployment {#deployment}

The instance running on [api.moxon.dev](https://api.moxon.dev) is built from a private repository that takes the package's code and adds only one plugin: `website`.
It exposes, from an environment variable, the data specific to this portfolio — project versions and statuses, the notification banner message — and adds to the same response the GitHub contribution graph, cached for 10 minutes.
This instance also answers on `api.sylvain.sh`, my personal domain, which points to the same server.

Everything else — the more than 40 public endpoints and the rate limiting — comes from the code of the `moxondev/api` repository, unmodified; the documentation has its own project ([Moxon Docs](/en/project/docs)).
So you can run the same API yourself, minus that plugin.

## Security {#security}

- **Tiered rate limiting** — `2,000 req/hour` per IP with open access, higher tiers (up to `10,000`) with a token, always counted per IP, burst protection calibrated per plan (`50` to `200 req/10s`), a cap per IPv6 `/48` network and a global cap of `50,000 req/hour`, all counted by [`@moxon/limiter`](/en/project/limiter); an invalid limit stops the instance at startup instead of answering `429` to everyone
- **Bearer authentication** — optional token in the `Authorization` header, with the `GET /auth` endpoint to check its tier and its limits
- **Security headers** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`
- **Quiet responses** — `X-Robots-Tag: noindex` on every response, no more `X-Powered-By` header, and `GET /favicon.ico` answers `204` before the limiter: a browser tab does not spend the quota
- **External hosts** — `/hyperplanning` (deprecated) requires `HTTPS` and rejects `localhost` and the usual private IPv4 addresses, without DNS resolution or redirect control
- **Protected logs** — `/logs` stays closed as long as no token is configured, and parameter values are stripped from the logged requests
- **Body limit** — `10 kb` for `express.json()` and `express.urlencoded()`
- **Error filtering** — paths and stack traces hidden in error responses, unknown endpoints answered with a structured JSON `404`, `Allow` on every `405` and `WWW-Authenticate: Bearer` on a `401` (except on `/logs`)

## Get started now {#start}

1. See the [documentation](https://moxon.dev) to explore all the endpoints
2. Try it directly from your terminal:

```bash
curl https://api.moxon.dev/v6/color
curl https://api.moxon.dev/v6/username
curl https://api.moxon.dev/v6/token -X POST -H "Content-Type: application/json" -d '{"len": 32}'
```

Or without worrying about the version number, `/latest` always points to the most recent one:

```bash
curl -L https://api.moxon.dev/latest/color
```

3. Or install the package to import it in your code, or to run it on your own server

## Usage limits {#limits}

These quotas apply to **my public instance**: on your side, it is your server, so your rules.

[api.moxon.dev](https://api.moxon.dev) is **free** with a quota of **2,000 requests per hour** per IP address, with no sign-up or token.
Plans with higher limits (up to 10,000 req/hour) are detailed on the Pricing page of the [documentation](https://moxon.dev).
The `GET /auth` endpoint lets you check at any time the tier associated with a token and the limits that apply to it.

![A curl call on the public instance: the JSON response, then the headers announcing the quota of 2,000 requests per hour](/images/projects/moxon/curl)
