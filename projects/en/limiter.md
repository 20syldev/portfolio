---
description: "A small rate limiter with a sliding window per key and a global cap, where the caller supplies the clock."
longDescription: "npm package written in TypeScript, with no dependency at all, that decides whether a request goes through or not: a sliding window per key, an optional global cap and a limit specific to each call. It reads no time and starts no timer, because the caller supplies the clock, so it runs on any JavaScript engine and can be tested without waiting."
---

## About {#about}

**Limiter** (`@moxon/limiter`) is a small rate limiter: for each request, you ask it whether it can go through, and it answers yes or no with what is needed to fill the `Retry-After` and `X-RateLimit-*` headers.
It counts each key, for example an IP address, over a sliding window, and can add a global cap that limits all the keys together.
It is published on [NPM](https://www.npmjs.com/package/@moxon/limiter), the code is at [github.com/moxondev/limiter](https://github.com/moxondev/limiter), and it ships with its TypeScript types, with no dependency at all.

Its idea fits in one sentence: **the caller supplies the clock**. The package reads no time and starts no timer, which makes it usable on any JavaScript engine, since the code uses no Node API, and very easy to test.

## Usage {#usage}

```bash
npm install @moxon/limiter
```

```js
import { createLimiter } from "@moxon/limiter";

const limiter = createLimiter({
    window: 10_000, // Length of the window in milliseconds
    client: 100, // Requests a key can make over any window
    global: 1000, // Requests all the keys can make together, no limit if absent
});

const decision = limiter.check(ip, Date.now());

if (decision.ok) {
    // Let it through: decision.remaining requests are left, the oldest leaves the window in decision.reset seconds
} else {
    // Reject: decision.scope is "client" or "global", decision.retryAfter is the number of seconds to wait
}
```

A request that goes through is counted, a rejected request is counted nowhere: a client that keeps insisting is accepted again as soon as its window empties.

## The responses {#answers}

- **Accepted** — `{ ok: true, limit, remaining, reset }`: `remaining` requests are left and the oldest leaves the window in `reset` seconds
- **Key at its cap** — `{ ok: false, scope: "client", limit, retryAfter }`
- **Global cap reached** — `{ ok: false, scope: "global", limit, retryAfter }`, looked at first

`reset` and `retryAfter` are whole seconds, at least 1 and at most the window rounded to the second, ready for a `Retry-After` or `X-RateLimit-Reset` header. No message is built: the text of a rejection belongs to the caller.

## Use cases {#recipes}

- **A limit per call** — a third argument replaces the key's cap for that call, for example for a per-token plan: `limiter.check(ip, Date.now(), plan.perWindow)`
- **With `node:http`** — the connection's address identifies the client, a rejection answers `429` with `Retry-After`, and a success sets `X-RateLimit-Limit` and `X-RateLimit-Remaining`
- **With a `fetch` handler** — behind a proxy that rewrites a header with the client's address, the same check returns a `Response` with status `429`
- **Several limiters** — a limiter has only one window, so a burst limit and an hourly limit are two limiters checked one after the other, and a request only counts in a limiter if it lets it through
- **A test without a timer** — the clock is a number you supply: `check("a", 0)` goes through, `check("a", 999)` is rejected with `retryAfter` at 1, and `check("a", 1000)` goes through again, since the first request has a whole window

```js
const burst = createLimiter({ window: 10_000, client: 20 });
const hourly = createLimiter({ window: 3_600_000, client: 1000 });

const now = Date.now();
const decision = burst.check(ip, now);
const answer = decision.ok ? hourly.check(ip, now) : decision;
```

## How it works {#how}

A key is counted over a **sliding window**: a request stays counted until it is `window` milliseconds old. With `window: 10_000` and `client: 3`, requests at 0, 2000 and 4000 fill the cap, a request at 5000 is rejected with `retryAfter: 5`, and a request at 10,000 goes through since the first one has left.

The global cap, on the other hand, is counted over a **fixed window**: it opens at the first check, then again at the first check after its end, and every request that goes through is counted in it.
Inactive keys are swept by the checks themselves, once per window, so no timer runs.

## Guarantees {#guarantees}

- **Checked values** — every value is an integer of at least 1, otherwise a `RangeError` is thrown, as for a `now` that is not finite or an invalid `limit`
- **Any string is a key** — `__proto__` included
- **A rejection costs nothing** — neither to its key, nor to the global cap
- **A lowered limit** — a request that goes through with a `limit` lower than the content of the window gets a `retryAfter` that waits for enough requests to leave
- **Memory bounded by the cap** — a key keeps one timestamp per request in the window, so a cap of 100 retains at most 100 timestamps per key; without a global cap, the number of keys in a window is bounded only by what the caller sends

## Tech stack {#tech}

The package is written in **TypeScript** and published as **ESM** only, with its types, for **Node.js** 22.12 or later or any engine that runs ES2022 modules. It has no runtime dependency and declares no side effects.
The tests run with Node's built-in runner (`node --test`), and the project is checked by ESLint and Prettier. Continuous integration checks the code on every push, and each GitHub release publishes the package to npm, checking that the tag matches the version in `package.json`.
The project is released under the **BSD-3-Clause** license.
