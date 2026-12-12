---
title: Layout and responsive design
description: Flexbox, CSS Grid, breakpoints, containers, scroll, viewport units and layout strategies for adaptive interfaces.
---

## CSS layout models {#intro}

For a long time, CSS layout was done with `float` and `table` pushed beyond their intended use. Since 2015–2020, two dedicated models dominate: **Flexbox** for 1D layouts (a row or a column) and **CSS Grid** for 2D layouts (rows and columns at the same time).

## Flexbox {#flexbox}

Flexbox is ideal for arranging elements **along a single axis** — a navigation bar, a row of cards, a group of buttons.

```css
.container {
    display: flex;
    flex-direction: row; /* or column */
    justify-content: space-between; /* alignment on the main axis */
    align-items: center; /* alignment on the cross axis */
    flex-wrap: wrap; /* wrap to a new line on overflow */
    gap: 1rem; /* spacing between items */
}
```

### Flexbox cheat sheet

| Property          | Common values                                           | Effect                      |
| ----------------- | ------------------------------------------------------- | --------------------------- |
| `flex-direction`  | `row`, `column`, `row-reverse`                          | Direction of the main axis  |
| `justify-content` | `flex-start`, `center`, `space-between`, `space-around` | Alignment on the main axis  |
| `align-items`     | `stretch`, `center`, `flex-start`, `flex-end`           | Alignment on the cross axis |
| `flex-wrap`       | `nowrap`, `wrap`                                        | Line wrapping               |
| `gap`             | `1rem`, `8px 16px`                                      | Spacing between items       |
| `flex-grow`       | `0`, `1`                                                | Expansion to fill the space |
| `flex-shrink`     | `0`, `1`                                                | Shrinking on overflow       |
| `flex-basis`      | `auto`, `200px`, `50%`                                  | Base size before flex       |

```css
/* flex shorthand: grow shrink basis */
.item {
    flex: 1 1 0; /* grows, shrinks, basis 0 */
}
.item {
    flex: 0 0 200px; /* fixed 200px size, doesn't change */
}
.item {
    flex: 1; /* grows to fill the space */
}
```

## CSS Grid {#grid}

CSS Grid is ideal for **2D layouts** — a whole page with header/sidebar/content/footer, a photo gallery, a grid of cards with precise alignment.

```css
.grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr); /* 3 equal columns */
    gap: 1.5rem;
}

/* Classic header/sidebar/main/footer grid */
.page {
    display: grid;
    grid-template-areas:
        "header header"
        "sidebar main"
        "footer footer";
    grid-template-rows: auto 1fr auto;
    grid-template-columns: 250px 1fr;
    min-height: 100vh;
}

.header {
    grid-area: header;
}
.sidebar {
    grid-area: sidebar;
}
.main {
    grid-area: main;
}
.footer {
    grid-area: footer;
}
```

### Useful Grid functions

```css
/* repeat() — repeat columns */
grid-template-columns: repeat(4, 1fr);

/* minmax() — size between a min and a max */
grid-template-columns: repeat(3, minmax(200px, 1fr));

/* auto-fill vs auto-fit — automatic number of columns */
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
/* auto-fill leaves empty columns, auto-fit stretches them */
```

## Breakpoints and responsive design {#breakpoints}

**Responsive design** means adapting the layout to the screen size. **Breakpoints** are the thresholds at which the layout changes.

### Standard breakpoints (Tailwind CSS)

| Name       | Threshold | Typical targets                         |
| ---------- | --------- | --------------------------------------- |
| _(mobile)_ | 0–639px   | Smartphones in portrait                 |
| `sm`       | ≥ 640px   | Smartphones in landscape, small tablets |
| `md`       | ≥ 768px   | Tablets in portrait                     |
| `lg`       | ≥ 1024px  | Tablets in landscape, small laptops     |
| `xl`       | ≥ 1280px  | Desktop computers                       |
| `2xl`      | ≥ 1536px  | Large screens                           |

### Mobile-first vs desktop-first

**Mobile-first**: write the base CSS for mobile, then add adaptations for large screens with `min-width` media queries. This is the recommended approach.

```css
/* Mobile-first (recommended) */
.grid {
    grid-template-columns: 1fr; /* mobile: 1 column */
}

@media (min-width: 768px) {
    .grid {
        grid-template-columns: 1fr 1fr; /* tablet: 2 columns */
    }
}

@media (min-width: 1024px) {
    .grid {
        grid-template-columns: repeat(4, 1fr); /* desktop: 4 columns */
    }
}
```

In Tailwind CSS, the breakpoint prefix applies to `min-width` by default:

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4"></div>
```

> **In practice**: Designing mobile-first forces you to prioritize content. What fits in 320px of width is what is truly essential. Secondary features can be added for large screens.

## Viewport units {#viewport}

Viewport units are relative to the size of the browser window:

| Unit   | Meaning                    | Notes                            |
| ------ | -------------------------- | -------------------------------- |
| `vw`   | 1% of the viewport width   | —                                |
| `vh`   | 1% of the viewport height  | Unstable on mobile (address bar) |
| `svh`  | Small viewport height      | Minimum height (bar visible)     |
| `lvh`  | Large viewport height      | Maximum height (bar hidden)      |
| `dvh`  | Dynamic viewport height    | Adapts dynamically               |
| `vmin` | 1% of the smaller (vw, vh) | —                                |
| `vmax` | 1% of the larger (vw, vh)  | —                                |

On mobile, `100vh` is a classic source of bugs: the address bar takes up part of the screen and can appear or disappear while scrolling. `100dvh` solves this problem.

```css
/* May overflow on mobile (address bar) */
.hero {
    height: 100vh;
}

/* Adapts to the actual available height */
.hero {
    height: 100dvh;
}
```

## Containers and max-width {#containers}

Limiting the content width improves readability on large screens (lines that are too long = reading fatigue):

```css
.container {
    margin: 0 auto; /* horizontal centering */
    padding: 0 1rem; /* margin on mobile */
    max-width: 1200px;
    width: 100%;
}

@media (min-width: 768px) {
    .container {
        padding: 0 2rem;
    }
}
```

Tailwind CSS simplifies this with the `container` class + `mx-auto`. Common max widths depending on the context:

| Context              | Recommended width         |
| -------------------- | ------------------------- |
| Body text (articles) | `max-w-prose` (65ch)      |
| Content pages        | `max-w-3xl` – `max-w-4xl` |
| Application pages    | `max-w-5xl` – `max-w-6xl` |
| Wide grids           | `max-w-7xl`               |

## Safe areas (mobile notch) {#safe}

Modern devices with a notch (iPhone, Android) have non-displayable areas at the corners and at the bottom. The CSS `env()` function exposes these areas:

```css
/* Minimum padding + safe area (takes the larger) */
.fixed-bottom {
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
}

/* For elements fixed at the top */
.fixed-header {
    top: env(safe-area-inset-top);
}
```

## Scroll and overflow {#scroll}

### Scroll control

```css
/* Hide the scrollbar while keeping the scroll */
.container {
    -ms-overflow-style: none; /* IE */
    scrollbar-width: none; /* Firefox */
    overflow: auto;
}
.container::-webkit-scrollbar {
    display: none; /* Chrome/Safari/Edge */
}
```

### CSS scroll snap

The native `scroll-snap-type` property lets you build carousels and "page by page" layouts without JavaScript:

```css
/* Horizontal carousel */
.carousel {
    scroll-snap-type: x mandatory;
    overflow-x: auto;
    display: flex;
    gap: 1rem;
}

.carousel-item {
    scroll-snap-align: start;
    min-width: 80%;
}
```

> **In practice**: `scroll-snap-type: x mandatory` forces an exact stop on each item. `proximity` lets the browser decide whether snapping is relevant depending on the scroll speed.

### Scroll-margin for anchors

When using anchor links (`#section`), a fixed header can hide the target:

```css
/* Offset equal to the header height */
[id] {
    scroll-margin-top: 80px;
}
```

## Z-index and stacking context {#zindex}

**z-index** controls the stacking order of elements. A **stacking context** is created by `position: relative/absolute/fixed/sticky` combined with a non-auto `z-index`, or by certain CSS properties (`transform`, `opacity < 1`, `filter`…).

```css
/* Tiered z-index system — avoids arbitrary values */
:root {
    --z-below: -1;
    --z-base: 0;
    --z-raised: 10;
    --z-dropdown: 100;
    --z-sticky: 200;
    --z-overlay: 300;
    --z-modal: 400;
    --z-toast: 500;
}
```

> **Note**: A high z-index inside a child stacking context will never "break through" a parent stacking context. If an element with `z-index: 9999` stays under another one, it is almost always a stacking context problem, not an insufficient value.

## Going further {#next}

- [CSS animations and transitions](/en/help/design/animations) — smooth scroll, transitions
- [UI components](/en/help/design/components) — layout inside Flexbox/Grid components
- [Web accessibility](/en/help/design/accessibility) — tab order, skip links
- [User interactions](/en/help/design/interactions) — drag-to-scroll, carousel, patterns
