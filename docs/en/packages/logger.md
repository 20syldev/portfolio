---
title: "Logger.ts"
description: "Minimalist Node.js module to generate, format and serve structured logs as JSON."
---

## Installation {#install}

### Via npm

```bash
npm install @20syldev/logger.ts
```

### Import

```js
import { createLogger } from "@20syldev/logger.ts";
```

## Usage {#usage}

### Create a logger

```js
const logger = createLogger({
    maxEntries: 500,
    order: "desc",
    theme: "detailed",
});
```

### Add entries

```js
logger.log({
    method: "GET",
    url: "/api/users",
    status: 200,
    duration: "45ms",
});
```

### Log levels {#levels}

Each entry can carry a level: `debug`, `info`, `warn` or `error`. Use the dedicated methods, or set `level` directly in the entry.

```js
logger.debug({ method: "GET", url: "/debug/query", status: 200 });
logger.info({ method: "GET", url: "/api/users", status: 200 });
logger.warn({ method: "POST", url: "/api/upload", status: 413 });
logger.error({ method: "DELETE", url: "/api/data", status: 500 });
```

The `level` option sets a minimum level: anything less severe is ignored (the method returns `null` and nothing is stored). An entry passed to `.log()` without `level` counts as `info` for this filter, but it is stored without a `level` field.

```js
const logger = createLogger({ level: "warn" });

logger.info({ url: "/noisy" }); // → null, not stored
logger.error({ url: "/boom" }); // → stored
```

The level is only displayed if the theme contains the `{level}` placeholder, which the `detailed` theme does (see [Console themes](#themes)).

### Log from a native HTTP server

```js
import http from "node:http";

const logger = createLogger();

http.createServer((req, res) => {
    const start = Date.now();
    res.end("OK");
    logger.request(req, res, { duration: `${Date.now() - start}ms` });
}).listen(8080);
```

### Serve the logs as JSON

```js
logger.serve(3000);
// → http://127.0.0.1:3000 returns a JSON array of the logs
```

Available query parameters for filtering and sorting:

```
GET /?order=desc&sort=timestamp
GET /?limit=50&status=200&method=GET
GET /?_group=auth
GET /?level=warn
```

`level` is a minimum, not an equality: `?level=warn` returns the `warn` and `error` entries. Entries without a `level` field are treated as `info`.

### Health endpoint

```
GET /health → { "ok": true, "count": 42 }
```

## Features {#features}

- **Structured logs** — each entry is timestamped and stored as JSON
- **Built-in HTTP server** — serve your logs through a JSON API with filtering and sorting
- **Console themes** — 4 built-in themes and support for custom themes
- **Log levels** — `debug`, `info`, `warn`, `error`, with a configurable minimum level and a `?level=` filter
- **Groups** — organize your logs by namespace
- **Events** — listen to the `log` and `clear` events to trigger actions
- **Automatic TTL** — old entries are removed automatically with `maxAge`
- **Native HTTP compatible** — log directly from Node.js `req`/`res` objects
- **Zero dependencies** — no external dependency

## Configuration options {#options}

| Option       | Default       | Description                                                                                                   |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------- |
| `maxEntries` | `1000`        | Maximum number of logs in memory (FIFO eviction)                                                              |
| `cors`       | `"*"`         | CORS origin header for `serve()`                                                                              |
| `order`      | `"asc"`       | Default sort order (`"asc"` or `"desc"`)                                                                      |
| `sort`       | `"timestamp"` | Default sort field                                                                                            |
| `console`    | `true`        | Automatically print to the console on every `.log()`                                                          |
| `theme`      | `"colored"`   | Theme name, custom object, or `false` to disable                                                              |
| `maxAge`     | `null`        | TTL in seconds (automatically removes old entries)                                                            |
| `level`      | `"debug"`     | Minimum stored level: `"debug"`, `"info"`, `"warn"` or `"error"`                                              |
| `timeFormat` | `"time"`      | Timestamp format: `"time"`, `"iso"`, `"locale"`, `"date"`, `"datetime"`, `"utc"`, or `(date: Date) => string` |

## Methods {#methods}

| Method                       | Description                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `.log(entry)`                | Adds a structured entry. Adds `timestamp` automatically if missing. Returns the entry or `null`. |
| `.request(req, res, extras)` | Logs from native Node.js HTTP objects. Returns the entry or `null`.                              |
| `.debug(entry)`              | Like `.log()`, with the `debug` level. Same for `.info()`, `.warn()` and `.error()`.             |
| `.print(entry)`              | Manually prints an entry to the console.                                                         |
| `.entries()`                 | Returns all stored logs (sorted, filtered by TTL).                                               |
| `.clear()`                   | Removes all stored logs.                                                                         |
| `.serve(port)`               | Starts an HTTP server serving the logs as JSON.                                                  |
| `.group(name)`               | Creates a sub-logger with a namespace.                                                           |
| `.on(event, cb)`             | Listens to an event (`"log"`, `"clear"`).                                                        |
| `.off(event, cb)`            | Removes an event listener.                                                                       |

## Console themes {#themes}

Four built-in themes are available: `minimal`, `colored` (default), `detailed` and `plain`. Among them, only `detailed` displays the level (`{level}`, in uppercase) and the status icons.

A theme's format accepts the `{time}`, `{level}`, `{method}`, `{url}`, `{status}`, `{duration}` and `{icon}` placeholders. The level is colored by `levelDebug` (gray), `levelInfo` (cyan), `levelWarn` (yellow) and `levelError` (red) in `colors`.

```js
// Use a built-in theme
const logger = createLogger({ theme: "detailed" });

// Custom theme
const logger = createLogger({
    theme: {
        format: "{time} {level} {icon} {method} {url} → {status} ({duration})",
        colors: {
            timestamp: "\x1b[90m",
            levelError: "\x1b[41m",
            method: "\x1b[36m",
            status2xx: "\x1b[32m",
            status5xx: "\x1b[31m",
        },
        icons: {
            success: "✓",
            serverError: "✗",
        },
    },
});

// Disable console output
const logger = createLogger({ console: false });

// Manual output
logger.print(entry);
```

## Groups {#groups}

Groups let you organize logs by namespace:

```js
const auth = logger.group("auth");
auth.log({ method: "POST", url: "/login", status: 200 });
// Console (default theme): [auth] 12:34:56 POST /login 200
// The entry includes _group: "auth"
```

With the `detailed` theme, the same line shows the icon and the arrow, and the level for entries that have one:

```js
const logger = createLogger({ theme: "detailed" });
const auth = logger.group("auth");

auth.info({ method: "POST", url: "/login", status: 200 });
// Console: [auth] 12:34:56 INFO ✓ POST /login → 200
```

A group exposes the same methods as the logger: `.log()`, `.debug()`, `.info()`, `.warn()`, `.error()`, `.request()` and `.print()`.

Groups can be filtered with the `?_group=auth` parameter on the HTTP server.

## Events {#events}

```js
logger.on("log", (entry) => {
    if (entry.status >= 500) sendAlert(entry);
});

logger.on("clear", () => console.log("Logs cleared"));
```

Two events are available: `"log"` (triggered on every entry) and `"clear"` (triggered when the logs are cleared).

## Public exports {#exports}

Beyond `createLogger`, the module exposes utilities and types for advanced use:

```js
import {
    createLogger,
    // Theme utilities
    themes, // Record of the built-in themes
    resolveTheme, // Resolve a name or config into a Theme object
    defaultColors, // Default ANSI palette
    defaultIcons, // Default status icons
    getLevelColor, // Resolve the ANSI color of a log level
    // Levels
    LOG_LEVELS, // Tuple of levels, from least to most severe
    LEVEL_PRIORITY, // Record mapping each level to its numeric priority
    // Event bus
    createEventBus, // Standalone event emitter (used internally)
} from "@20syldev/logger.ts";
```

## TypeScript types {#types}

```ts
import type {
    LogEntry,
    LogLevel,
    Logger,
    SubLogger,
    LoggerOptions,
    Theme,
    CustomTheme,
    ThemeColors,
    ThemeIcons,
    TimeFormat,
    LoggerEvent,
    EventCallback,
    EventBus,
    ServeContext,
} from "@20syldev/logger.ts";
```

## Prerequisites {#prerequisites}

- Node.js (>= 18)
- No external dependency

## Troubleshooting {#troubleshooting}

### Module not found after installation

- Check that the package is properly installed: `npm ls @20syldev/logger.ts`
- Make sure you use the right ESM import syntax

### The HTTP server does not start

- Check that the port is not already in use
- Make sure `serve()` is called with a valid port number

### Logs do not show in the console

- Check that the `console` option is not set to `false`
- Check that the theme is not disabled (`theme: false`)
