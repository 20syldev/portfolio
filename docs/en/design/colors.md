---
title: Colors and color spaces
description: Color theory, modern color spaces, accessible palettes, light/dark theme handling and semantic tokens.
---

## Why colors are complex {#intro}

Color in CSS is more complicated than it looks. Typing `#3b82f6` in a CSS file asks the browser to display an RGB value on a screen — but **which screen?** A latest-generation iPhone covers the P3 gamut (wider than sRGB), while an old TN monitor stays within strict sRGB. And `#ff0000` red is not perceptually as "red" as `#00ff00` is "green", even though the hexadecimal values are symmetrical.

Modern color spaces (`oklch`, `oklab`, `display-p3`) were designed to solve these problems.

## Color spaces {#spaces}

### sRGB and its limits

The historical format (`hex`, `rgb()`, `hsl()`) works in the **sRGB** space, which covers about 35% of the colors visible to the human eye. That is enough for most cases, but modern screens can display more.

`hsl()` is often presented as "intuitive" (hue, saturation, lightness), but its lightness (`l`) is **not perceptually uniform**: a yellow at `hsl(60 100% 50%)` looks much brighter than a blue at `hsl(240 100% 50%)`, even though both have `l = 50%`.

### oklch — the modern space

**oklch** is the recommended space for design systems today. It defines colors along three axes:

| Axis | Name      | Meaning                | Range                       |
| ---- | --------- | ---------------------- | --------------------------- |
| `L`  | Lightness | Perceptual lightness   | 0 (black) → 1 (white)       |
| `C`  | Chroma    | Intensity / saturation | 0 (gray) → ~0.4 (saturated) |
| `H`  | Hue       | Hue angle              | 0° → 360°                   |

```css
/* oklch syntax */
oklch(0.623 0.214 259)       /* vivid blue */
oklch(0.97 0 0)              /* very light gray (C=0 = neutral gray) */
oklch(0.577 0.245 27.325)    /* red */
oklch(0.6 0.2 280)           /* violet */
oklch(1 0 0 / 10%)           /* white at 10% opacity */
```

The main advantage: two colors with the **same `L` value** really have the same lightness as perceived by the eye, whatever their hue. This makes it much easier to build consistent and accessible palettes.

```
Same L = 0.6 in hsl vs oklch:

hsl(60 100% 50%)  ← vivid yellow, perceived as very bright
hsl(240 100% 50%) ← vivid blue, perceived as much darker
  → Same L value, very different perceived lightness

oklch(0.6 0.2 60)  ← yellow, perceived at lightness 0.6
oklch(0.6 0.2 240) ← blue, perceived at lightness 0.6
  → Same L value, same perceived lightness ✓
```

> **Note**: oklch is supported by all modern browsers (Chrome 111+, Firefox 113+, Safari 15.4+). Older browsers ignore unknown values and apply a fallback value.

## Semantic tokens {#tokens}

The best practice is to define colors in two layers: **primitives** (raw values) and **semantic** tokens (usage intentions).

### Primitive tokens

```css
:root {
    /* Neutrals */
    --neutral-0: oklch(1 0 0); /* white */
    --neutral-100: oklch(0.97 0 0); /* very light gray */
    --neutral-400: oklch(0.708 0 0); /* medium gray */
    --neutral-900: oklch(0.145 0 0); /* near-black */

    /* Accents */
    --violet-400: oklch(0.6 0.2 280);
    --red-500: oklch(0.577 0.245 27.325);
    --green-500: oklch(0.723 0.2 152);
}
```

### Semantic tokens

```css
:root {
    /* Interface */
    --background: var(--neutral-0);
    --foreground: var(--neutral-900);
    --muted: var(--neutral-100);
    --muted-foreground: var(--neutral-400);
    --primary: var(--neutral-900);
    --border: var(--neutral-100);
    --destructive: var(--red-500);
}
```

The semantic name expresses the **intention**, not the value. `--background` can be white or dark depending on the theme — components don't need to know which exact value is used.

## Light and dark theme {#themes}

The dark theme consists of **redefining the semantic tokens** in a different context, without modifying the components.

```css
/* Light theme — default */
:root {
    --background: oklch(1 0 0);
    --foreground: oklch(0.145 0 0);
    --card: oklch(1 0 0);
    --border: oklch(0.922 0 0);
}

/* Dark theme — .dark class on <html> */
.dark {
    --background: oklch(0.145 0 0);
    --foreground: oklch(0.985 0 0);
    --card: oklch(0.205 0 0);
    --border: oklch(1 0 0 / 10%);
}
```

With Tailwind CSS v4, the `dark:` variant is configured to target elements within a `.dark` context:

```css
@custom-variant dark (&:is(.dark *));
```

In React, the **next-themes** library automatically adds/removes the `.dark` class on `<html>` according to the system preference (`prefers-color-scheme`) or the user's choice.

> **In practice**: When you build a component, always use semantic tokens (`bg-background`, `text-foreground`) and never raw colors (`bg-white`, `text-black`). Your component will automatically work in both light and dark mode.

## Contrast and accessibility {#contrast}

The **WCAG 2.1** standard defines minimum contrast ratios between text and its background:

| Level                 | Normal text | Large text (18px+) | UI components |
| --------------------- | ----------- | ------------------ | ------------- |
| **AA** (minimum)      | 4.5:1       | 3:1                | 3:1           |
| **AAA** (recommended) | 7:1         | 4.5:1              | —             |

oklch makes contrast easier to control because the `L` axis is directly proportional to perceived lightness. To ensure AA between a light background (`L=0.97`) and dark text (`L=0.145`), the ratio is far exceeded.

Online tools like **Colour Contrast Checker** (coolors.co) or the Accessibility tab in Chrome DevTools let you check ratios in real time.

## Palettes and scales {#scales}

A good color palette is a **regular scale** of shades of the same hue. In oklch, you just vary `L` linearly while keeping `C` and `H` fixed:

```css
/* Green palette generated in oklch */
--green-100: oklch(0.95 0.05 152);
--green-200: oklch(0.87 0.1 152);
--green-300: oklch(0.78 0.14 152);
--green-400: oklch(0.68 0.18 152);
--green-500: oklch(0.58 0.2 152); /* base color */
--green-600: oklch(0.48 0.18 152);
--green-700: oklch(0.38 0.15 152);
--green-800: oklch(0.28 0.1 152);
--green-900: oklch(0.18 0.06 152);
```

> **Note**: Chroma (`C`) naturally decreases toward the extremes of lightness (white and black), because very light or very dark colors can't be very saturated. This is normal and expected — oklch handles it smoothly.

## Selection and accent colors {#accent}

The text selection color (the highlight under the cursor) is often forgotten but is part of the experience:

```css
::selection {
    background: oklch(0.6 0.2 280); /* violet */
    color: white;
}
```

A single accent (here violet, H=280) used consistently — text selection, focus ring, animation particles — creates a discreet but recognizable visual identity.

## Going further {#next}

- [Web typography](/en/help/design/typography) — fonts, scales, readability
- [Web accessibility](/en/help/design/accessibility) — WCAG contrast, ARIA, screen readers
- [Animations and transitions](/en/help/design/animations) — colors in motion
- [UI components](/en/help/design/components) — using tokens in CVA variants
