---
description: "Redesign of the zenetys.com website, built on a bento grid, bilingual, and scoring 100 and 99 on PageSpeed Insights."
longDescription: "Complete redesign of the ZENETYS website: a static, bilingual (FR/EN) Next.js 16 site built on a bento grid, scoring 100 on desktop and 99 on mobile on PageSpeed Insights. A built-in editor, backed by a Fastify and SQLite backend, manages pages, articles, media, colors and redirects before they are exported at build time."
---

## About {#about}

The [ZENETYS](https://www.zenetys.com) website presents the company, its services, its technologies, its team and its articles, in French and English.
I carried out its complete redesign: the public site, built on a **bento grid**, and the **editor** that lets the team keep it up to date without touching the code. It replaces the old WordPress site, whose old addresses are redirected to their equivalents or, for some, deliberately removed.

## Performance {#performance}

The site scores **100 on desktop** and **99 on mobile** on [PageSpeed Insights](https://pagespeed.web.dev/), with a score of **100** in best practices and in SEO, and **0** layout shift.
That score does not come from a minimalist site: it comes from a critical path that does not depend on JavaScript.

- **Everything is static** — each page is rendered at build time by the Next.js static export and served as a plain file, with no server rendering or API call before the first paint
- **Server components by default** — only the interactive elements (slideshows, menu, search, cookie banner) are client-side islands, and the rarely used features (the editor, the search index) are chunks loaded on demand
- **A text LCP** — the hero title is the largest element displayed, painted as soon as its font arrives, without waiting for an image
- **Self-hosted fonts** — three variable families split by alphabet, of which only the Latin subset is preloaded, with `font-display: swap` and fallback fonts adjusted to the metrics (`size-adjust`, `ascent-override`) so that nothing moves on load
- **Images prepared at build time** — sharp produces seven WebP widths (128 to 1,920 px) of each media file, and a custom `next/image` loader ties them to the `srcset` with no manifest or image server; each image is lazy-loaded and sized by `sizes`
- **Light and dark theme without a double download** — both versions of an image are present, but the one for the hidden theme is never loaded
- **Videos reserved for large screens** — decorative videos go through `<source media>` and `preload="none"`, so mobile devices and visitors who limit animations download none
- **Nothing hidden on first paint** — the appearance animations only touch the tiles below the fold, and the page stays entirely visible without JavaScript
- **No third parties** — no remote font, no tag manager, no analytics before consent: everything comes from a single origin, over a single HTTP/2 connection

## Public site {#site}

- **Bento grid** — each page is a sequence of blocks (tiles, stacks, collections, slideshows, carousels, quotes, logos, faces) assembled in the editor
- **Bilingual** — French and English with next-intl, `hreflang` and canonical URLs in the pages as in the sitemap
- **Full-text search** — Pagefind indexes the text of pages and articles at build time; the search window puts titles first and shows the passage found
- **Articles and RSS feeds** — a blog with one feed per language
- **Contact form** — the site itself sends the email for each message, kept for three months then deleted
- **SEO** — Open Graph and Twitter metadata, JSON-LD structured data on detail pages, `robots.txt` and `security.txt`
- **Accessibility** — skip link, semantic `h1` heading, carousels announced to screen readers, animations turned off under `prefers-reduced-motion`, contrasts checked in the color editor

![The home page on the bento grid: four service tiles, a news block and a Focus carousel, assembled in the editor.](/images/projects/zwebsite/bento)

![Full-text search: pages are ranked with their title first, the passage found below it and the searched words highlighted.](/images/projects/zwebsite/search)

## Editor {#editor}

The content lives in a **Fastify** and **SQLite** backend, exported at build time. The built-in editor covers the whole site:

- **Pages** — a tree structure where blocks move with the mouse as well as the keyboard, a source editable as YAML, importing a YAML file after a dry run, and a "Toutes les largeurs" (All widths) view that shows the page on four screens at once
- **Publishing** — each publication builds a candidate version, shown page by page with its broken links, which goes live on its own or waits for approval; the previous version comes back in one click, and pages and entries can be scheduled
- **Site colors** — one screen that gathers the colors of the tiles, the background, the links and the buttons, shows the contrast of each and lets you try the palette on the real site before publishing it
- **Media library** — folders three levels deep without the addresses changing, drag and drop, bulk actions and "Où est-ce affiché ?" (Where is this displayed?) for each file
- **Lists and entries** — technologies, services, team, testimonials: each list can be sorted, filtered, exported and imported as YAML, with a thirty-day trash
- **Redirects** — one screen that lists the old addresses and flags the broken redirects (missing target, loop, more than one hop) and the broken internal links from the last build
- **Permissions** — administrator and manager roles, single sign-on login and a fallback account

## Tech stack {#tech}

The public site is built on **Next.js 16** (App Router, static export), **React 19** and **TypeScript**, with **Tailwind CSS v4**, **Radix** primitives, next-intl and next-themes.
The backend uses **Fastify 5**, **better-sqlite3**, **sharp** for the image variants, **Zod** to validate the schemas shared with the site and **Pagefind** for search.
The site is served as static files behind a reverse proxy, with HSTS and strict security headers.
