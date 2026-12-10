---
description: "The documentation for Moxon, my API, for developers."
longDescription: "Documentation for the Moxon API built with Next.js: a Try panel and a Playground that really call the API, code examples in four languages, a keyboard-driven search palette, versions from v1 to v6 and a bilingual FR/EN interface with a light, dark or system theme."
---

## About {#about}

This is the documentation for [Moxon](/en/project/moxon), my API and Node.js package, available at [moxon.dev](https://moxon.dev).
It covers more than 40 endpoints split into categories, with what is needed to test them live, code examples and the pages of the previous API versions.

## Features {#features}

**Testing:**

- **Try panel** on the v4 to v6 endpoints (except `hyperplanning` in v6, deprecated): a form built from the parameters sends a real request to [api.moxon.dev](https://api.moxon.dev) and shows the status, duration, size, headers and response (colored JSON, text or image)
    - `Ctrl` + `Enter` sends the request, and an empty required field is flagged and gets the focus on click, rather than disabling the button
    - the `Retry-After` of a `429` response is read and displayed as "Try again in N s"
- **Playground** for versions v4 to v6, with an endpoint selector whose choice is kept in the address (`?endpoint=hash`) so a direct link can be shared
- **Code examples** in **cURL**, **JavaScript**, **Python** and **PHP**, generated in the Try panel and the Playground from the request that is actually sent, and on each page from an example in the documentation
- **Copy** in one click of a code block, of the base URL or, on mobile, of the response, and "Copy as Markdown" to take a whole page from a computer

![The Try panel of an endpoint: the form built from the parameters, the generated cURL and the API's real response with its status, duration and size](/images/projects/docs/try)

![The Playground with the QR Code endpoint: the form on the left, the request actually sent and the image returned by the API on the right, with the matching code](/images/projects/docs/playground)

**Navigating:**

- **Search palette** (`Ctrl` + `K` or `/`): a MiniSearch index per version and per language, built in the browser, with the `post:` and `get:` filters, search by route (`/uuid`) or by HTTP error code (`429`), the five most recently opened results, a "did you mean" suggestion and, on desktop, a preview next to the results
- **Sidebar**: endpoint filter, collapsible categories with their counter, `GET` and `POST` methods and status icons (experimental, deprecated)
- **Versions** from v1 to v6, with a migration banner on v5, a "legacy version" banner on v4 and a "retired version" banner on versions v1 to v3, which the API no longer serves
- **Bilingual**: English at the root, French under `/fr/`, with the browser language detected on the first visit to the home page
- **Theme**: light, dark or system, with no flash on load, and keyboard shortcuts for the language, the version and the theme
- **Mobile**: a full-screen sheet menu and a "Try this request" bar that opens the Try panel in a sheet
- **Old URLs**: those of the old site redirect to the new ones, and the 404 page offers search and a suggestion

![The search palette (Ctrl + K) with the get: filter: endpoints and parameters grouped together, and the page preview next to the results](/images/projects/docs/recherche)

## Pages as data {#content}

The pages are no longer written in Markdown: each page is a typed TypeScript module, made of blocks (paragraphs, parameter and field tables, examples, Try panel, callouts) rendered by a fixed set of components.
Each text carries its English version and its French version, and a check script fails if a translation is missing.
Navigation, search, the Playground and the code examples are all drawn from these same modules, so the route, method and parameters of an endpoint are declared only once, with no separate registry.

## Why Next.js {#why}

The old site, built with VitePress, had nearly 500 Markdown files and an endpoint registry that duplicated the pages.
Moving to Next.js let me declare the route and parameters of each endpoint only once and derive everything else from them.
The downside, which I watch with a script that measures the weight of the first load, is that a React runtime weighs more than a page of text.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export for GitHub Pages), **React 19** and **TypeScript** in strict mode, the site uses:

- **Tailwind CSS v4** and **shadcn/ui** (new-york, Radix primitives), with a single global stylesheet and semantic tokens
- **next-intl** for the interface texts, one JSON file per namespace with a checked FR/EN parity, and **next-themes** for the theme
- **MiniSearch** for search, **cmdk** for the palette, **vaul** for the mobile sheets and **Lucide** for the icons
- a **homemade syntax highlighter**, applied server-side to the code blocks of the pages and loaded in the browser only with the Try panel, rather than a third-party library
- an ink and yellow identity (`#fde68a`), with the Geist, Geist Mono and Bricolage Grotesque fonts
- more than 700 tests through Node.js's built-in runner, and a `check` command that chains types, lint, links and translations

## Deployment {#deploy}

The site is statically exported and published to GitHub Pages on every push to `master`.
Since a static export cannot send a `301` redirect, the old addresses of the VitePress site and their short forms are redirect pages generated at build time.
