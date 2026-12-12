---
title: "Moxon"
description: "Node.js/TypeScript package usable as a library or as a REST server, with 50 modules: images, mock data, network utilities, cryptography, real time and more."
---

## How it works {#internals}

`@moxon/api` is a **package** written in **strict TypeScript** with Node.js and Express, designed to be used in two ways:

- **As a library** — import only the modules you need
- **As a server** — the package ships its own Express application, so all the endpoints are available on port `3000`

[api.moxon.dev](https://api.moxon.dev) is just one **deployment** of this package among others: yours exposes the same public routes (apart from my personal plugin, see below).

The package used to be called `@20syldev/api`. The last version under that old name is deprecated. To migrate, run `npm uninstall @20syldev/api && npm install @moxon/api`, then rename the package in your imports (`@20syldev/api/v5` becomes `@moxon/api/v5`, the subpaths are unchanged).

Versions **v4, v5 and v6** are served side by side, **v6** being the current version; versions v1 to v3 were removed with 6.0.0, released under the old name. To get them back, install `@20syldev/api@5.9.0`.

v6 adds `badge`, makes the captcha answer with a **signed token** by default, moves `levenshtein` to `POST` and moves the identifiers of `chat` and `tic_tac_toe` into the request body. `hyperplanning` is **deprecated**: it still works, but v6 no longer lists it and it will be removed in 7.0.0.

The project includes more than **1,000 tests** (unit + HTTP integration) using the native `node:test`.

## Plugins {#plugins}

The published package is **entirely generic**: it contains no endpoint tied to my projects or my domains.

At startup, the application tries to import `./plugins/index.js`. If the file exists, every Express router it exports by default is mounted; otherwise, the API starts normally.

```ts
// src/plugins/index.ts
import { type Router } from "express";

import website from "./website.js";

const plugins: Router[] = [website];

export default plugins;
```

Each plugin is a regular Express `Router`, free to declare its own routes and to use the project's internal utilities. The compiled `dist/plugins/` folder is excluded from the npm distribution through `.npmignore`.

This is how my instance works: a private repository takes the package code and only adds a `src/plugins/` folder containing a `website` plugin (the metadata of my portfolio and status badges) and a router for the instance's favicon, mounted directly in `src/app.ts`. None of this ends up in the package you install.

## Prerequisites {#prerequisites}

- Node.js **>= 22.12.0**

## Installation {#install}

### Via npm

```bash
npm install @moxon/api
```

The library loads with `import` as well as with `require()` (since Node.js 22.12).

### Via Docker

Since 6.4.0, a public image is published on the GitHub Container Registry for `linux/amd64` and `linux/arm64`. It listens on port `3000` and is configured with the variables from the [Configuration](#config) section:

```bash
docker run -d --name moxon -p 3000:3000 ghcr.io/moxondev/api:latest
```

| Tag                 | Content                                    |
| ------------------- | ------------------------------------------ |
| `6.4.0`, `6.4`, `6` | A version, down to the minor and the major |
| `latest`            | The latest stable version                  |

Variables are passed with `-e`, or through a file with `--env-file`. The image runs as the `node` user, without root privileges, and writes nothing to disk: it therefore also starts with a read-only filesystem.

```bash
docker run -d --name moxon -p 3000:3000 --read-only --tmpfs /tmp \
    --env-file moxon.env ghcr.io/moxondev/api:latest
```

```bash
cat moxon.env
# CHALLENGE_SECRET=<output of openssl rand -hex 32>
# TRUSTED_PROXIES=uniquelocal
```

The image monitors itself: `docker ps` reports it as `healthy` as soon as `GET /` responds. To build it from a clone of the repository, run `docker build -t moxon-api .`.

Behind Docker, the client address seen by the server is that of the reverse proxy or of the Docker network, not the caller's: set `TRUSTED_PROXIES` to the proxy so that the limits count the real clients.

## Usage {#usage}

### Option 1: Import modules individually

```js
import { color, token, username } from "@moxon/api";

// Generate a random color
const couleur = color();
console.log(`HEX: ${couleur.hex}`);
console.log(`RGB: ${couleur.rgb}`);
console.log(`HSL: ${couleur.hsl}`);

// Generate a random username
const utilisateur = username();
console.log(`User: ${utilisateur.username}`);

// Generate a secure token
const jeton = token(16, "hex");
console.log(`Token: ${jeton}`);
```

### Option 2: Start your own server

From the installed package, just import the server entry:

```js
// server.mjs
import "@moxon/api/server";
```

```bash
node server.mjs
```

```
API is running on
    - http://127.0.0.1:3000
    - http://localhost:3000
```

From a clone of the repository, `npm run build && npm start` does the same thing, and `npm run dev` adds automatic reloading.

All the public endpoints are then available locally, as on [api.moxon.dev](https://api.moxon.dev) — it is the same code, except for the `website` plugin specific to my instance.

### Option 3: Read the endpoint manifest

The `@moxon/api/manifest` subpath describes the endpoints as data — name, method, path, category, first (`since`) and last (`until`) version that serve them when bounded, parameters and example request — rather than as code:

```js
import { manifest } from "@moxon/api/manifest";

const hash = manifest.find((entry) => entry.name === "hash");
console.log(hash.method, hash.path); // → post /hash
console.log(Object.keys(hash.params)); // → [ 'text', 'method', 'encoding' ]
console.log(hash.params.encoding); // → { type: 'string', options: [ 'hex', 'base64' ], default: 'hex' }
console.log(hash.example); // → { text: 'hello', method: 'sha256' }
```

The path is relative to the version: `/hash` corresponds to `POST /v6/hash`. The `ManifestEntry` type is exported for TypeScript.

A parameter states its `type`, its fixed `options` and its default value (`default`). It is only marked `required` when a request without it is rejected before the endpoint even runs: the other checks are left to the endpoint, so an unmarked parameter can still be mandatory.

This manifest is **experimental** and its shape may change in a minor version. It lists the 41 endpoints that answer in plain JSON and keep no state, that is **42 entries**: `levenshtein` appears twice, as `GET` up to v5 and then as `POST` since v6. Endpoints that return an image, keep a state (`chat`, `tic_tac_toe`, captcha and proof-of-work verification) or describe the API itself are not declared there yet.

## Available modules {#modules}

The v6 API exposes **50 endpoints**, in `GET` and `POST`, covering image generation, cryptography, mock data, network utilities, mathematics and more.

Most modules are imported as functions, but `algorithms`, `chart`, `encode`, `matrix`, `text` and `validate` are exported as **namespaces** — you then call the operation you want (`matrix.multiply(...)`, `chart.bar(...)`). `asymmetricAsync` is a variant of `asymmetric` that generates key pairs off the main thread.

The complete list with parameters, example requests and responses is available on [moxon.dev](https://moxon.dev) — or see the [documentation page](/en/project/docs) of my portfolio to learn more about the tool.

## Examples per module {#examples}

### Mock bank cards

```js
import { credit } from "@moxon/api";

const { cards } = credit("visa", 1, "full");
console.log(cards[0].formatted); // → "4532 9876 5432 1098"
console.log(cards[0].cvv); // → "847"
```

### Cron expressions

```js
import { cron } from "@moxon/api";

const { description, next } = cron("0 9 * * 1-5", 3);
console.log(description); // → "At 09:00, Monday through Friday"
console.log(next); // → ["2026-05-13T09:00:00.000Z", ...]
```

The description is returned in English.

### Avatars

```js
import { avatar } from "@moxon/api";

const { body } = avatar({ seed: "john", format: "svg", size: 200 });
// body contains an SVG string
```

### Levenshtein distance

```js
import { levenshtein } from "@moxon/api";

const { distance } = levenshtein("chat", "chien");
console.log(distance); // → 3
```

### JWT decoding

```js
import { jwt } from "@moxon/api";

const { header, payload, signature } = jwt(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc"
);
console.log(header); // → { alg: "HS256", typ: "JWT" }
console.log(payload); // → { sub: "1234567890" }
```

The signature is **not verified**: this module is meant for inspection, not for security validation.

### Case conversion

```js
import { caseConvert } from "@moxon/api";

const { result } = caseConvert("hello world", "snake");
console.log(result); // → "hello_world"
```

Available targets: `camel`, `pascal`, `snake`, `kebab`, `constant`, `title`, `sentence`, `upper`, `lower`.

### Math expression evaluation

```js
import { evaluate } from "@moxon/api";

const { result } = evaluate("sqrt(2) ^ 2 + pi", 4);
console.log(result); // → 5.1416

const { result: r2 } = evaluate("min(3, 7) * (2 + 5)", 0);
console.log(r2); // → 21
```

### Matrix operations

```js
import { matrix } from "@moxon/api";

const { result } = matrix.multiply(
    [
        [1, 2],
        [3, 4],
    ],
    [
        [5, 6],
        [7, 8],
    ]
);
console.log(result); // → [[19, 22], [43, 50]]

const { result: det } = matrix.determinant([
    [1, 2],
    [3, 4],
]);
console.log(det); // → -2
```

Available operations: `add`, `subtract`, `multiply`, `scalar`, `transpose`, `determinant`, `inverse`, `identity`.

### Symmetric encryption

```js
import { symmetric } from "@moxon/api";

// symmetric(action, text, key, algorithm?) — aes-256-gcm by default
const { result: encrypted } = symmetric("encrypt", "text to encrypt", "my-secret-key");
const { result: decrypted } = symmetric("decrypt", encrypted, "my-secret-key");
console.log(decrypted); // → "text to encrypt"
```

Accepted algorithms: `aes-256-gcm`, `aes-256-cbc`, `aes-128-gcm`. The key must be at least 8 characters long.

### Asymmetric encryption

```js
import { asymmetric } from "@moxon/api";

// Generate a 2048-bit RSA key pair
const { publicKey, privateKey } = asymmetric("keygen", { modulusLength: 2048 });

// Encrypt with the public key
const { result: encrypted } = asymmetric("encrypt", { text: "secret text", publicKey });

// Decrypt with the private key
const { result: decrypted } = asymmetric("decrypt", { text: encrypted, privateKey });
console.log(decrypted); // → "secret text"
```

`modulusLength` (`2048` or `4096`) only applies to `keygen`. The default algorithm is `rsa-oaep-sha256`.

### OTP codes

```js
import { otp } from "@moxon/api";

// Generate a TOTP secret with an otpauth:// URI
const { secret, uri } = otp("secret", { label: "sylvain", issuer: "Portfolio" });

// Generate a TOTP code from the secret
const { code, remaining } = otp("generate", { secret });

// Verify a code
const { valid, drift } = otp("verify", { secret, code });
console.log(valid); // → true
```

Available options: `algorithm` (`sha1` by default, `sha256` and `sha512` accepted), `digits` (`6` by default, `8` accepted), `period` (`30` by default, `15` or `60` accepted) and `counter` for HOTP mode.

Stick to `sha1`, `6` digits and `30` seconds unless you control both ends: most authenticator apps (Google Authenticator first) ignore the `algorithm` and `period` fields of the `otpauth://` URI (and `digits` on Android) and always compute with SHA-1, 6 digits, 30 seconds — the codes they display would then not match yours. This is not a weakness, though: HMAC-SHA1 is not affected by [SHA-1 collisions](/en/help/cryptography/hashing#collision).

## HTTP API {#http}

The API can also be used directly through HTTP requests on [api.moxon.dev](https://api.moxon.dev) or on your local server:

```bash
# Generate a random color
curl https://api.moxon.dev/v6/color

# Generate a QR code
curl "https://api.moxon.dev/v6/qrcode?url=https://sylvain.sh"

# Generate a token
curl -X POST "https://api.moxon.dev/v6/token" \
     -H "Content-Type: application/json" \
     -d '{"len": 16, "type": "hex"}'

# Analyze an IP
curl "https://api.moxon.dev/v6/ip?address=8.8.8.8"

# Next runs of a cron expression
curl "https://api.moxon.dev/v6/cron?expr=0+9+*+*+1-5&count=3"

# Mock bank card
curl "https://api.moxon.dev/v6/credit?brand=visa&count=1&format=full"

# Evaluate a math expression
curl "https://api.moxon.dev/v6/evaluate?expr=sqrt(2)%5E2%2Bpi&precision=4"

# Generate an SVG chart
curl -X POST "https://api.moxon.dev/v6/chart" \
     -H "Content-Type: application/json" \
     -d '{"type": "bar", "data": {"labels": ["A", "B", "C"], "datasets": [
       {"label": "Values", "values": [10, 20, 30]}
     ]}}'

# AES-256-GCM symmetric encryption
curl -X POST "https://api.moxon.dev/v6/symmetric" \
     -H "Content-Type: application/json" \
     -d '{"action": "encrypt", "algorithm": "aes-256-gcm", "key": "my-secret-key", "text": "hello"}'

# Generate an OTP secret
curl -X POST "https://api.moxon.dev/v6/otp" \
     -H "Content-Type: application/json" \
     -d '{"action": "secret"}'

# Decode a JWT
curl -X POST "https://api.moxon.dev/v6/jwt" \
     -H "Content-Type: application/json" \
     -d '{"token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.abc"}'

# Convert the case of a string
curl "https://api.moxon.dev/v6/case?text=hello+world&to=snake"
```

### Shortcuts {#shortcuts}

Two public utility routes exist outside of versioning:

```bash
curl https://api.moxon.dev/health   # status, version, uptime, memory, connections
curl https://api.moxon.dev/auth     # tier and limits of the supplied token
```

A third one, `/logs`, is reserved for the operator: it stays closed as long as no `LOGS_TOKEN` is configured, then requires the `X-Logs-Token` header.

The `/latest` prefix redirects to the current version with a `307`, which **preserves the method and the body** of the request: for a client that follows redirects (`curl -L`, `fetch`), `POST /latest/token` therefore works just as well as `GET /latest/color`, nested path and query string included.

## Authentication {#auth}

The API can be used **without an account**: without a token, requests are handled with the free tier limits.
To benefit from a paid plan, send your key in the `Authorization` header:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" https://api.moxon.dev/v6/infos
```

The `GET /auth` endpoint tells you which tier a token corresponds to and which limits apply to it:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" https://api.moxon.dev/auth
```

```json
{
    "authenticated": true,
    "tier": "pro",
    "limits": { "hourly": 6000, "burst": 120 }
}
```

Without a token, the response returns the `default` tier rather than an error. An invalid token returns a `401`.

## Usage limits {#limits}

These tiers apply to **my public instance** [api.moxon.dev](https://api.moxon.dev). On your own deployment, the values are configured through environment variables, detailed in the [Configuration](#config) section (`DEFAULT_LIMIT`, `ADVANCED_LIMIT`, `PRO_LIMIT`, `BUSINESS_LIMIT`, `GLOBAL_LIMIT`, the `*_BURST` variants and the `*_TOKEN_LIST`).

| Plan         | Price       | Requests/hour | Burst/10s |
| ------------ | ----------- | ------------- | --------- |
| **Free**     | Free        | 2,000         | 50        |
| **Advanced** | €2.99/month | 3,500         | 80        |
| **Pro**      | €4.99/month | 6,000         | 120       |
| **Business** | €9.99/month | 10,000        | 200       |

The limit always applies per IP address: the token only chooses the tier applied to that IP, with an anti-burst protection specific to each tier. An IPv4-mapped IPv6 address counts as its IPv4 form and any other IPv6 address as its `/64` block: changing address within the same `/64` therefore does not reset the quota. All the `/64` blocks of the same `/48` network also share a quota of **4 times** the hourly limit (otherwise `429` "Too many requests from your network."). A forwarded address that is not a valid IP counts as the connected peer, and only the requests that the per-client limits let through consume the global cap.
A global cap of 50,000 req/hour protects the instance as a whole. Responses expose the `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers (except for `401` invalid-token responses and for burst or global-cap `429` responses); `Retry-After` is only sent with `429` responses.
Paid plans are detailed on the Pricing page of the [documentation](https://moxon.dev).

## Configuration {#config}

All settings are optional and read from the environment; a `.env` file placed in the directory from which you run `node` is loaded automatically, without overriding variables that are already set. The server starts without any of them.

| Variable           | Default | Role                                                                                                                                             |
| ------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PORT`             | `3000`  | Listening port                                                                                                                                   |
| `DOCS_URL`         | —       | Documentation URL, reported by `/`, `/:version` and `/:version/infos`                                                                            |
| `REPO_URL`         | —       | Source repository, reported by `/:version/infos`                                                                                                 |
| `INSTANCE_CREATED` | —       | Launch date, reported by `/:version/infos`                                                                                                       |
| `LOGS_TOKEN`       | —       | Value required in the `X-Logs-Token` header to read `/logs`, which stays closed as long as it is absent                                          |
| `CHALLENGE_SECRET` | random  | Signing key for the captcha and proof-of-work tokens, drawn at random on every startup as long as it is absent                                   |
| `TRUSTED_PROXIES`  | one hop | Proxies trusted to read `X-Forwarded-For`: CIDR blocks separated by spaces or commas, or the `loopback`, `linklocal` and `uniquelocal` shortcuts |
| `GLOBAL_LIMIT`     | `50000` | Requests per hour accepted by the whole instance                                                                                                 |
| `DEFAULT_LIMIT`    | `2000`  | Requests per hour and per client                                                                                                                 |
| `DEFAULT_BURST`    | `50`    | Requests per 10-second window and per client                                                                                                     |

The three metadata variables are left out of the responses as long as they are not set: an instance therefore never advertises someone else's documentation or repository.

Higher quotas can be granted per client: the `ADVANCED_`, `PRO_` and `BUSINESS_` variants of `_LIMIT` and `_BURST` define the tiers, and the matching `*_TOKEN_LIST` variables contain the corresponding Bearer tokens, separated by spaces or commas. `GET /auth` tells you a client's tier and limits.

Three points need attention in production.

- The limit counters and the list of already used tokens live in the process memory: each instance of a multi-instance deployment therefore counts separately, and the same token can be accepted once per instance.
- As long as `CHALLENGE_SECRET` is absent, each process makes up its own key, so tokens stop being valid after a restart and are rejected by the other instances: set it explicitly as soon as several processes are running, with a high-entropy value such as `openssl rand -hex 32`.
- Without a proxy in front of the instance, set `TRUSTED_PROXIES` to a value that does not include your clients (for example `loopback`), otherwise a client can choose its IP address, and therefore its quota, with the `X-Forwarded-For` header. As long as the variable is absent, the server assumes exactly one reverse proxy in front of it and prints a warning at startup (except in tests).

## Testing locally {#local}

### From the GitHub repository

```bash
git clone https://github.com/moxondev/api.git
cd api
npm install
npm run dev
```

### From the npm package

```bash
mkdir my-api && cd my-api
npm init -y
npm install @moxon/api
```

Then create `index.mjs`:

```js
import "@moxon/api/server";
```

```bash
node index.mjs
```

## Troubleshooting {#troubleshooting}

### ERR_REQUIRE_ESM / ERR_REQUIRE_ASYNC_MODULE

- Without the `--experimental-require-module` flag, `require()` cannot load the package before Node.js 22.12: update Node.js (>= 22.12.0) or use `import`
- The server entry can never be loaded with `require()`: from CommonJS, use `import("@moxon/api/server")` (`await` is only allowed inside an `async` function)

### Cannot find module '../build/Release/canvas.node'

`canvas`, one of the package's dependencies, installs a native binary during installation. If the install scripts were skipped (`--ignore-scripts`, or a package manager that blocks them by default), importing the package, `@moxon/api/v4`, `@moxon/api/v5`, `@moxon/api/v6` and `@moxon/api/server` fails with this error.

- Build the missing binary: `npm rebuild canvas` (if `ignore-scripts=true` is set in your npm configuration: `npm rebuild canvas --ignore-scripts=false`)
- Or allow `canvas` scripts in your package manager (with pnpm: `pnpm approve-builds`), then reinstall

### The server does not start

- Check that port `3000` is not already in use, or pick another one with the `PORT` environment variable (for example `PORT=3001 node server.mjs`)
- Check the Node.js version: `node --version` (>= 22.12 required)
- Install the dependencies: `npm install`

### Module not found after installation

- Check that the package is installed: `npm ls @moxon/api`
- Check the Node.js version (>= 22.12.0)
