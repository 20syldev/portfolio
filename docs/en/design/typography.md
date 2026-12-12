---
title: Web typography
description: Web fonts, optimized loading, type scales, readability, accessibility and typography best practices for the web.
---

## Why typography matters {#intro}

Typography accounts for about **95% of the content of a web interface**. It is the text that conveys information, not the illustrations. Choosing and configuring your fonts well is one of the best returns on investment in design.

Good web typography means:

- **Readable** text at every size on every screen
- **Fonts that load fast** without blocking rendering
- A **clear hierarchy** between headings, subheadings and body text
- Respect for the user's preferences (browser zoom, size preferences)

## Font types {#types}

### Generic families

| Family          | Description                       | Examples                            |
| --------------- | --------------------------------- | ----------------------------------- |
| **Serif**       | Strokes end with small extensions | Georgia, Times New Roman, Lora      |
| **Sans-serif**  | No serifs, modern look            | Inter, Outfit, Helvetica            |
| **Monospace**   | Fixed-width characters            | Fira Code, JetBrains Mono, Cascadia |
| **Display**     | Expressive fonts for headings     | Fredoka, Playfair Display           |
| **Handwriting** | Imitation of handwriting          | Pacifico, Dancing Script            |

For web interfaces, **sans-serif** is the most common choice: better readability on screen, modern look, wide availability. Monospace is reserved for code.

### System fonts vs web fonts

There are two strategies for providing fonts:

**System stack**: uses the fonts already installed on the device, with no download at all.

```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
```

Advantage: maximum performance. Drawback: the rendering differs depending on the OS (macOS, Windows, Linux, iOS, Android).

**Web fonts**: downloads the font from a server.

```css
/* Google Fonts */
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap");
font-family: "Inter", sans-serif;
```

Advantage: visual consistency on all devices. Drawback: an extra network request.

## Optimized loading {#loading}

Font loading is a critical performance point. A badly configured font can cause a **FOUT** (Flash of Unstyled Text) or a **FOIT** (Flash of Invisible Text).

### font-display

The `font-display` property controls the behavior during loading:

| Value      | Behavior                                               |
| ---------- | ------------------------------------------------------ |
| `auto`     | Lets the browser decide                                |
| `block`    | Invisible text until the font arrives (FOIT)           |
| `swap`     | Visible text with a fallback font, then swap (FOUT)    |
| `fallback` | Short invisible delay, then fallback, then quick swap  |
| `optional` | Short invisible delay, no swap if the font is too slow |

```css
@font-face {
    font-family: "Inter";
    src: url("/fonts/inter.woff2") format("woff2");
    font-display: swap; /* recommended for body text */
}
```

### next/font — self-hosting in Next.js

Next.js provides the `next/font` module, which automatically downloads and self-hosts Google Fonts at build time:

```typescript
import { Inter, Fira_Code } from "next/font/google";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    display: "swap",
});
```

Advantages: zero network calls to Google at runtime, GDPR compliance (no data sent to Google), better performance.

> **In practice**: next/font injects the fonts as CSS variables (`--font-inter`) on the `<body>` element. You then reference them in Tailwind through `@theme`: `--font-sans: var(--font-inter)`.

## Type scale {#scale}

A **type scale** is a set of text sizes that work harmoniously together, usually based on a ratio. The most common ones:

| Ratio | Name           | Sizes (16px base)         |
| ----- | -------------- | ------------------------- |
| 1.125 | Major second   | 16, 18, 20, 22.5, 25.3... |
| 1.250 | Major third    | 16, 20, 25, 31.25, 39...  |
| 1.333 | Perfect fourth | 16, 21.3, 28.4, 37.9...   |
| 1.500 | Perfect fifth  | 16, 24, 36, 54, 81...     |

Tailwind CSS provides an opinionated default scale (xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl) that covers most needs:

```css
/* Approximate equivalents */
text-xs     → 12px   (0.75rem)
text-sm     → 14px   (0.875rem)
text-base   → 16px   (1rem)
text-lg     → 18px   (1.125rem)
text-xl     → 20px   (1.25rem)
text-2xl    → 24px   (1.5rem)
text-4xl    → 36px   (2.25rem)
```

## Readability {#readability}

### Line length

The optimal **line length** for reading is between **45 and 75 characters** (about 60 for body text). Lines that are too long tire the eyes, and lines that are too short break the rhythm.

```css
/* Constrain the text width */
max-width: 65ch; /* 65 characters — "ch" = width of the "0" character */
```

### Line height

A line height between **1.4 and 1.6** for body text improves readability. Tailwind offers `leading-relaxed` (1.625) as a good default.

```css
/* Body text */
line-height: 1.6;

/* Headings — tighter line height */
line-height: 1.2;
```

### Letter spacing

For body text, the font's default spacing is usually optimal. For uppercase headings or small text, a slight increase helps:

```css
/* Uppercase / small caps */
letter-spacing: 0.05em;

/* Body text — often 0 or very close to 0 */
letter-spacing: -0.01em;
```

## Visual hierarchy {#hierarchy}

A clear hierarchy guides the eye through the page. It relies on four levers:

```
Size         →   important elements are larger
Weight       →   bold for headings, regular for body text
Color        →   foreground for the main content, muted-foreground for the secondary
Spacing      →   a larger margin above sections = visual separation
```

Example of a typical hierarchy:

| Element         | Size     | Weight | Color            |
| --------------- | -------- | ------ | ---------------- |
| Page title (h1) | 2.25rem  | 700    | foreground       |
| Subtitle (h2)   | 1.5rem   | 600    | foreground       |
| Body text (p)   | 1rem     | 400    | foreground       |
| Secondary text  | 0.875rem | 400    | muted-foreground |
| Caption / label | 0.75rem  | 500    | muted-foreground |

## Fonts and dyslexia {#dyslexia}

About **10% of the population** is dyslexic. Some fonts are designed to reduce confusion between similar characters (b/d, p/q, n/u):

- **Lexend** — reduces cognitive load, improved spacing
- **OpenDyslexic** — specific letter shapes to anchor orientation
- **Atkinson Hyperlegible** — designed by the Lighthouse for the Blind Foundation

Offering a **font selector** in the accessibility settings lets users choose the font that suits them best.

> **Note**: There is no font that is universally better for all dyslexic people — preferences vary from person to person. Offering the choice is more effective than imposing a "dyslexia" font.

## Going further {#next}

- [Colors and color spaces](/en/help/design/colors) — text/background contrast, accessibility
- [Web accessibility](/en/help/design/accessibility) — WCAG, minimum text size, zoom
- [UI components](/en/help/design/components) — application in component variants
