---
description: "Minimalist Node.js module to generate and serve structured logs as JSON."
longDescription: "Minimalist NPM module for Node.js to generate, format and serve structured logs as JSON, with customizable themes, a group system and a built-in HTTP API."
---

## About {#about}

Logger.ts is a minimalist NPM module for Node.js that generates, formats and serves structured logs in JSON format.
It is published on NPM as [@20syldev/logger.ts](https://www.npmjs.com/package/@20syldev/logger.ts) and has no external dependencies.

## Features {#features}

Logger.ts is designed to be simple to use while offering great flexibility.

**Main capabilities:**

- **Structured logs**: each entry is timestamped and stored in JSON format
- **Built-in HTTP server**: serve your logs through a JSON API with filtering and sorting by parameters
- **Console themes**: 4 built-in themes (`minimal`, `colored`, `detailed`, `plain`) and support for custom themes
- **Groups**: organize your logs by namespace to categorize them better
- **Events**: listen to the `log` and `clear` events to trigger actions
- **Automatic TTL**: old entries are deleted automatically with the `maxAge` option
- **Native HTTP compatibility**: log directly from the `req`/`res` objects of Node.js
- **Levels**: `debug`, `info`, `warn` and `error`, with a minimum level that drops the less important entries
- **Filtered reading**: `entries()` filters by level, by time (`since`) and by count (`limit`), and `size` counts the entries without copying them
- **Redaction**: the `redact` hook edits or drops an entry before it is stored, printed or emitted
- **Injectable clock**: the `now` option gives the time of the entries and of the TTL, which makes tests independent of the time
- **Values treated as data**: control characters and ANSI sequences are escaped, loops are handled and logging never throws

![The four built-in console themes (minimal, colored, detailed, plain) applied to the same five demo entries, from the plainest to the most detailed](/images/projects/logger/themes)

The `detailed` theme adds the level of each entry and works with groups. The `level` option filters out the less important entries, and a custom format lets you compose your own line:

![The detailed theme across the auth and api groups, with one color per level, then the same series filtered by level: "warn" and formatted with a custom format](/images/projects/logger/levels)

## Installation {#installation}

```console
npm install @20syldev/logger.ts
```

## Usage {#usage}

Create a logger, add entries and serve them in a few lines:

```js
import { createLogger } from "@20syldev/logger.ts";

const logger = createLogger({ theme: "detailed", maxEntries: 500 });

logger.log({ method: "GET", url: "/api/users", status: 200, duration: "45ms" });

logger.serve(3000);
// → http://127.0.0.1:3000 returns the logs as JSON
```

The built-in server supports filtering through query parameters (`?status=200&method=GET&limit=50`) and exposes a `/health` endpoint for monitoring. The `level` parameter is a minimum level there, and a request target that is not a URL gets a 400 error.

The server also lives in its own entry, `@20syldev/logger.ts/serve`, so that the module never loads `node:http`: `serve(logger, 3000)` does the same as `logger.serve(3000)`.

![The built-in server returns the logs as JSON, here filtered with level=warn (warnings and errors only), and exposes a /health endpoint for monitoring](/images/projects/logger/serve)
