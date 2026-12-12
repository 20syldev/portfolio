---
title: Improving your PageSpeed Insights score
description: Read a PageSpeed Insights report and fix the critical path of a static Next.js site, covering fonts, JavaScript, the main image, lazy loading and accessibility.
---

## Introduction {#intro}

**PageSpeed Insights** (PSI) measures a page with **Lighthouse**, on a simulated phone for the mobile score and on a computer for the desktop score, then adds the real-world Chrome measurements when the site has enough visitors. A score is rarely fixed by slimming down "everything": it is fixed by finding **what blocks the display of the largest element**, then taking it off the path.

This guide follows the approach used on this site, a **statically exported Next.js** site hosted on GitHub Pages. Mobile performance went from about **50-60 to 85-91** and desktop performance to **98-100**, without changing how the page looks: the measurements for each step are given below.

## What PageSpeed measures {#metrics}

The performance score is a weighted average of five lab metrics:

| Metric                             | What it tells you                                        | Weight |
| ---------------------------------- | -------------------------------------------------------- | ------ |
| **TBT** (Total Blocking Time)      | how long JavaScript blocks the page                      | 30%    |
| **LCP** (Largest Contentful Paint) | when the largest element (image or heading) is displayed | 25%    |
| **CLS** (Cumulative Layout Shift)  | how much the layout jumps around while loading           | 25%    |
| **FCP** (First Contentful Paint)   | when the first element appears                           | 10%    |
| **Speed Index**                    | how quickly the page fills in                            | 10%    |

On mobile, Lighthouse simulates a **slow 4G network** and a **throttled processor**: a site that is fast on a desktop computer can look slow there. The mobile score is the benchmark, because it is the one that reveals the flaws in the critical path.

## Start with the critical path {#critical}

The starting diagnosis was not "too much JavaScript" in the broad sense, but **what loads before the LCP**: about 1.3 MB of fonts and scripts, broken down as follows:

- **twenty-three preloaded font files**, even though only one font is displayed at first
- all the **Markdown content** (help, project and watch pages) bundled into the JavaScript of every page
- a page **hidden for one second** behind an entrance animation starting at `opacity: 0`
- off-screen sections, dialogs and effects built at load time

Each of these is an **independent lever**: you change one, measure, then move on to the next. Changing several things at once makes it impossible to know what helped.

## Preload a single font {#fonts}

With `next/font`, every declared font is **preloaded by default**. On a site that offers a font picker, that means as many requests before the first paint. Keep the preload for the default font and turn it off for the others:

```ts
import { Inter, Outfit } from "next/font/google";

// Default font: preloaded, it is shown on the first paint
const outfit = Outfit({
    variable: "--font-outfit",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
});

// Other choices: fetched only when the visitor picks them
const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    preload: false,
});
```

Fonts with `preload: false` remain available: the browser downloads them when the CSS uses them. Result on this site: **23 preloaded files replaced by one**.

## Take the content out of the JavaScript {#content}

A data import in a client component **ends up in the bundle of every page** that uses that component. When that data is Markdown, the weight quickly becomes considerable: more than **300 KB** of code to download and parse at startup, for pages the visitor doesn't open.

The solution is to separate the **index** (titles, descriptions, order), which is lightweight and useful everywhere, from the **content**, read only by the page that displays it. A generation script writes both, and a single module reads the content:

```ts
import docsContent from "@/data/docs-content.json";

const docsText: Record<string, string> = docsContent;

/**
 * Retrieves the markdown content of a doc by its identifier.
 * Kept apart from the doc index so that only the server pages, which pass one page on, import it.
 */
export function getDocContent(docId: string): string | null {
    return docsText[docId] ?? null;
}
```

What matters is who **imports** this module: a server page reads it at build time and sends the client only the text of **one** page. As soon as a client component imports it, all the content goes back into the JavaScript.

## Don't hide the page {#entrance}

An entrance animation that starts from `opacity: 0` **delays the FCP and the LCP**: as long as the element is transparent, Lighthouse doesn't count it as displayed. Here, the page stayed invisible for about a second on the first load.

The fix didn't remove the animation, it changed it: on the first load, the page and the header **slide a few pixels over 0.4 seconds without ever disappearing**. The full fade, slide and zoom are kept for page changes, where the content is already there.

## Load on demand {#lazy}

What isn't needed for the first paint shouldn't be in the first load. Three tools cover most cases.

**Heavy components, with `next/dynamic`**, for a dialog, a command palette or a decorative effect:

```tsx
import dynamic from "next/dynamic";

const loadContact = () => import("@/components/dialogs/contact").then((m) => m.ContactDialog);

const Contact = dynamic(loadContact, { ssr: false });
```

So that the dialog doesn't lose its closing animation, mount it on the **first opening** and keep it afterwards:

```ts
export function useOnce(flag: boolean) {
    const [seen, setSeen] = useState(flag);

    if (flag && !seen) setSeen(true);

    return seen || flag;
}
```

**Off-screen elements, with an `IntersectionObserver`**, for a card that downloads images or scrolls badges: it acts only when it is visible **and** the browser tab is in the foreground.

```ts
export function useVisible<T extends Element>(ref: RefObject<T | null>) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let onScreen = false;
        const sync = () => setVisible(onScreen && !document.hidden);

        const observer = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            sync();
        });
        observer.observe(el);
        document.addEventListener("visibilitychange", sync);

        return () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", sync);
        };
    }, [ref]);

    return visible;
}
```

**Panels that only appear after an action.** The "Projects" tab on the home page is built only on the **first interaction**, or right away if you land directly on it: the home page has about **a third fewer elements** to render.

So that the first click doesn't have to wait, you can **prepare** a component as soon as its button is hovered or focused, with the same import function (`loadContact()` in the example above).

## Prioritize the main image {#lcp}

When the LCP is an image, Lighthouse checks that the browser **discovers it early** and requests it with a **high priority**. Without a hint, it comes after the scripts. One attribute is enough:

```tsx
<img src="/avatar.webp" alt="Portrait" fetchPriority="high" />
```

On this site, the portrait on the home page is the largest element displayed at load time. Two changes improved it: `fetchPriority="high"`, which passes the request discovery audit, and an **8 KB WebP** file in place of an old **47 KB** favicon used as an image. The heaviest SVG icons were also slimmed down, with no visible difference.

The score gain from `fetchPriority` alone was zero: the mobile measurement went from 85 to 84. The audit passes, but it is not what makes the score.

## Accessibility {#a11y}

The accessibility score gets fixed at the same time, and largely with simple actions. On this site, it went from **83 to 100** on mobile and from **78 to 100** on desktop, with four families of fixes:

- a **name read by screen readers** for every button or link represented by a single icon (search, theme, menu, social networks), with `aria-label`
- a correct **heading order**, with no skipped levels
- **sufficient contrast** for inactive elements, such as the navigation bar tabs in the light theme
- **targets that are large and spaced enough** for the navigation dots, easy to hit with a finger

There is also a point that Lighthouse raises on a home page: declare the **main content area** (`<main>`) of every page and every tab, so that screen readers and keyboard navigation can jump straight to it.

## Measure without fooling yourself {#measure}

- **Compare bytes, not durations.** Times vary when the machine is doing something else at the same time. The compressed JavaScript weight, the total transfer, the number of requests and the number of DOM elements are stable from one measurement to the next.
- **One lever at a time**, measured alone with Lighthouse, before moving on.
- **Local Lighthouse and PSI don't always give the same score**: PSI runs a more recent version of Lighthouse, sometimes with extra audits. The decisive result is the one from PSI on the published page.
- **Measure the deployed page**, not the development server.

## The results {#results}

Local measurements before and after the first two series of changes (fonts, content, tab built on demand, slimmed SVGs):

| Metric                | Before    | After     |
| --------------------- | --------- | --------- |
| Compressed JavaScript | 657 KiB   | 318 KiB   |
| Total transfer        | 1,750 KiB | 627 KiB   |
| Requests              | 112       | 74        |
| DOM elements          | 1,537     | about 990 |

Loading the dialogs, the command palette, the animated logo and the Matrix effect on demand then brought the startup JavaScript from **319 to 298 KiB** and the transfer from **590 to 569 KiB**.

PageSpeed Insights scores recorded across versions:

| Step                            | Mobile (performance) | Desktop (performance) |
| ------------------------------- | -------------------- | --------------------- |
| Before the changes              | 50 to 60             | about 80              |
| Fonts, content, faster entrance | 85                   | 100                   |
| High priority on the portrait   | 84                   | 100                   |
| Next version, 5.5.0             | 91                   | 98                    |

In the 5.3.x releases, the mobile LCP stayed around **3.8 seconds** on the simulated network and the TBT at **70 ms**.

## What didn't work {#failed}

- **Next.js `experimental.inlineCss`**, to remove the render-blocking CSS: the home page HTML went from 124 KB to 679 KB, with the CSS written twice. Abandoned.
- **Excluding the Markdown and public files from Tailwind's scan** (`@source not`): only 0.5 KB gained once compressed.
- **Making the home page a server component**: every section of the home page is a client island (dragging, carousels, window-dependent grids, API calls), so only the surrounding markup would change sides.

## What remains out of reach {#remaining}

PSI still flags a few points that static hosting like GitHub Pages doesn't let you fix:

- the **cache duration**: GitHub Pages sends `max-age=600`, and setting a long duration requires a CDN in front of the site
- the **legacy JavaScript** (about fifteen KiB), which comes from Next.js polyfills and can't be removed from the site's code
- the **render-blocking CSS**, about 150 ms, which automatic inlining makes worse instead of fixing (see above)

## Summary {#summary}

| Lever                              | Measured effect                                                 |
| ---------------------------------- | --------------------------------------------------------------- |
| Preload a single font              | 23 preloaded files replaced by 1                                |
| Content out of the JavaScript      | more than 300 KB less at startup                                |
| Entrance without `opacity: 0`      | the page is no longer invisible for a second                    |
| Load on demand                     | 319 → 298 KiB of startup JavaScript, a third of the DOM removed |
| Prioritized and slimmed main image | discovery audit passed, 47 KB favicon → 8 KB WebP               |
| Accessibility                      | 83 → 100 (mobile), 78 → 100 (desktop)                           |
