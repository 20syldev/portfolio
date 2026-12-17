---
description: "Three small rate limiters that compose, where the caller supplies the clock."
longDescription: "npm package written in TypeScript, with no dependency at all, that decides whether a request goes through or not: a sliding window per key, a per-key quota over a window aligned on the clock, a global counter and a limit specific to each call. It reads no time and starts no timer, because the caller supplies the clock, so it runs on any JavaScript engine and can be tested without waiting."
---

## About {#about}

**Limiter** (`@moxon/limiter`) is a small rate limiter: for each request, you ask it whether it can go through, and it answers yes or no with what is needed to fill the `Retry-After` and `X-RateLimit-*` headers.
It counts each key, for example an IP address, over a sliding window, and can add a global cap that limits all the keys together.
Since 1.1.0, it also offers a per-key quota over the hour of the clock and a global counter, which you combine with the first one.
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

## The three limiters {#limiters}

- **`createLimiter`** — a sliding window per key, with an optional global cap
- **`createQuota`** — a cap per key over a fixed window aligned on the clock: with an hour, it ends at the next full hour, given in seconds left (`reset`) and in epoch seconds (`resetAt`) for `X-RateLimit-Reset`
- **`createCounter`** — a cap for all the requests together over a single fixed window, which opens when you say, with a cap that can change at every call for a budget that depends on the plan of the request

`createQuota` and `createCounter` can decide without counting: `peek` gives the answer `check` would give, and `commit` counts the request once the caller has decided, so a request only uses the budgets of the limiters it passed and a rejected client does not exhaust the others.
Conversely, `countRefused` lets a rejected burst extend the client's penalty, on `createLimiter` and on `createQuota`, and `sweep(now)` with `size` free the memory of an idle server and tell how many keys are held.

![A quota of 2 requests per hour at 10:15 UTC: the first two go through, the third is rejected with the number of seconds to wait, and resetAt gives the end of the hour in epoch seconds, which is 11:00 UTC](/images/projects/limiter/quota)

## The responses {#answers}

- **Accepted** — `{ ok: true, limit, remaining, reset, resetAt }`: `remaining` requests are left and the oldest leaves the window in `reset` seconds
- **Key at its cap** — `{ ok: false, scope: "client", limit, retryAfter, resetAt }`
- **Global cap reached** — `{ ok: false, scope: "global", limit, retryAfter, resetAt }`, looked at first

`reset` and `retryAfter` are whole seconds, at least 1 and at most the window rounded to the second, ready for a `Retry-After` or `X-RateLimit-Reset` header. `resetAt` gives the same deadline in epoch seconds, ready for `X-RateLimit-Reset`. A quota or a counter answers `{ ok: false, limit, remaining: 0, retryAfter, resetAt }` when the cap is reached.
No message is built: the text of a rejection belongs to the caller.

## Use cases {#recipes}

- **A limit per call** — a third argument replaces the key's cap for that call, for example for a per-token plan: `limiter.check(ip, Date.now(), plan.perWindow)`
- **With `node:http`** — the connection's address identifies the client, a rejection answers `429` with `Retry-After`, and a success sets `X-RateLimit-Limit` and `X-RateLimit-Remaining`
- **With a `fetch` handler** — behind a proxy that rewrites a header with the client's address, the same check returns a `Response` with status `429`
- **Several limiters** — a limiter has only one window, so a burst limit and an hourly limit are two limiters checked one after the other, and a request only counts in a limiter if it lets it through; with `peek` then `commit`, it only uses the budgets of the limiters it passed
- **A test without a timer** — the clock is a number you supply: `check("a", 0)` goes through, `check("a", 999)` is rejected with `retryAfter` at 1, and `check("a", 1000)` goes through again, since the first request has a whole window

```js
const burst = createLimiter({ window: 10_000, client: 20 });
const hourly = createLimiter({ window: 3_600_000, client: 1000 });

const now = Date.now();
const decision = burst.check(ip, now);
const answer = decision.ok ? hourly.check(ip, now) : decision;
```

![A node:http server that sets the X-RateLimit headers on every response, then answers 429 with Retry-After once the quota of 2 requests is reached, seen with curl](/images/projects/limiter/headers)

## How it works {#how}

A key is counted over a **sliding window**: a request stays counted until it is `window` milliseconds old. With `window: 10_000` and `client: 3`, requests at 0, 2000 and 4000 fill the cap, a request at 5000 is rejected with `retryAfter: 5`, and a request at 10,000 goes through since the first one has left.

![A 10-second window that accepts 3 requests per key: the first three go through, the next two are rejected with the number of seconds to wait, and the request at 10,000 ms goes through again](/images/projects/limiter/window)

The global cap, on the other hand, is counted over a **fixed window**: it opens at the first check, then again at the first check after its end, and every request that goes through is counted in it.
A key of `createQuota`, for its part, is counted over a **fixed window aligned on the clock**: all the keys change window at the same instant, a multiple of `window` since the epoch, and `createCounter` counts over a fixed window too, which opens when you say.
Inactive keys are swept by the checks themselves, once per window, so no timer runs.

## Guarantees {#guarantees}

- **Checked values** — every value is an integer of at least 1 and at most 2^53 - 1, otherwise a `RangeError` is thrown, as for a `now` that is not finite or an invalid `limit`
- **Any string is a key** — `__proto__` included
- **A rejection costs nothing** — neither to its key, nor to the global cap, except to its key with `countRefused`
- **A clock that goes back** — a quota keeps the count of a client instead of giving it a fresh quota, and the README asks for a clock that does not go back
- **A flooded key** — stays fast to decide, instead of slowing down at every request
- **A lowered limit** — a request that goes through with a `limit` lower than the content of the window gets a `retryAfter` that waits for enough requests to leave
- **Memory bounded by the cap** — a key keeps one timestamp per request in the window, so a cap of 100 retains at most 100 timestamps per key (with `countRefused`, one per request made in the window, rejected ones included); without a global cap, the number of keys in a window is bounded only by what the caller sends

## Tech stack {#tech}

The package is written in **TypeScript** and published as **ESM** only, with its types, for **Node.js** 22.12 or later or any engine that runs ES2022 modules. It has no runtime dependency and declares no side effects.
The tests run with Node's built-in runner (`node --test`), including a replay test that plays the same sequences on 1.0.1 and on the current version and checks that every answer is identical, `resetAt` aside, and the project is checked by ESLint and Prettier. Continuous integration checks the code on every push, and each GitHub release publishes the package to npm, checking that the tag matches the version in `package.json`.
The README keeps the essentials and the documentation of each limiter lives in the `docs` folder of the repository.
The project is released under the **BSD-3-Clause** license.
