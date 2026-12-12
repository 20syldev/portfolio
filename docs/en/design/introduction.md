---
title: Introduction to design systems
description: Design system fundamentals, design principles, design tokens, modern tools and how to set one up in a web project.
---

## What is a design system? {#intro}

A **design system** is a set of documented rules, components and visual tokens that keep an interface consistent across all the pages and screens of a product. Unlike a simple style guide (a static PDF file), a design system is **alive**: it evolves with the product and its code can be used directly by developers.

The best-known design systems are **Material Design** (Google), **Carbon** (IBM), **Polaris** (Shopify) and **Radix** (WorkOS). Each one defines a color palette, typography rules, reusable components and interaction patterns.

### Why should you care?

- **Consistency** — A button looks the same everywhere. A user who learns a pattern on one page recognizes it on all the others.
- **Speed** — Developers assemble existing components instead of recreating elements on every page.
- **Maintainability** — Changing the primary color or the radius of the buttons happens in a single place and spreads everywhere.
- **Accessibility** — Accessibility rules are built into the components themselves, not left to the goodwill of each developer.

## The layers of a design system {#layers}

A design system is organized in layers, from the most abstract to the most concrete:

```
┌───────────────────────────────────────────────┐
│  Patterns (forms, navigation, layout)         │
├───────────────────────────────────────────────┤
│  Components (Button, Card, Dialog, Tooltip)   │
├───────────────────────────────────────────────┤
│  Tokens (colors, typography, spacing)         │
├───────────────────────────────────────────────┤
│  Principles (accessibility, responsive, tone) │
└───────────────────────────────────────────────┘
```

The **principles** guide the decisions at every layer. The **tokens** are the atomic values. The **components** assemble tokens into reusable elements. The **patterns** combine components into complete experiences.

## Design tokens {#tokens}

**Design tokens** are the atoms of the system: name-value pairs that encode every visual decision.

| Category       | Token examples                          | Possible values              |
| -------------- | --------------------------------------- | ---------------------------- |
| **Colors**     | `--color-primary`, `--color-background` | `#1a1a2e`, `oklch(0.95 0 0)` |
| **Typography** | `--font-sans`, `--font-size-lg`         | `Inter`, `1.125rem`          |
| **Spacing**    | `--spacing-sm`, `--spacing-xl`          | `0.5rem`, `2rem`             |
| **Radius**     | `--radius-md`, `--radius-full`          | `8px`, `9999px`              |
| **Shadows**    | `--shadow-sm`, `--shadow-lg`            | `0 1px 2px rgba(0,0,0,0.1)`  |

Two levels are often distinguished:

- **Primitive tokens** — raw values (`blue-500: #3b82f6`)
- **Semantic tokens** — usage intentions (`--color-primary: var(--blue-500)`)

```css
/* Primitive tokens */
:root {
    --blue-500: oklch(0.623 0.214 259);
    --gray-100: oklch(0.97 0 0);
    --gray-900: oklch(0.145 0 0);
}

/* Semantic tokens */
:root {
    --color-primary: var(--blue-500);
    --color-background: var(--gray-100);
    --color-foreground: var(--gray-900);
}
```

This indirection lets you switch themes (light/dark) by redefining only the semantic tokens, without touching the components.

> **In practice**: Modern CSS frameworks like Tailwind CSS v4 let you declare tokens with `@theme` and expose them directly as utility classes (`bg-primary`, `text-foreground`, etc.).

## Design principles {#principles}

Every design system relies on principles that guide decisions when the rules don't cover a case. Here are the most common ones:

| Principle                       | Description                                                                       |
| ------------------------------- | --------------------------------------------------------------------------------- |
| **Consistency over creativity** | Reuse an existing component even if a unique design would be "prettier"           |
| **Accessibility by default**    | Every component must be usable with a keyboard and compatible with screen readers |
| **Mobile-first**                | Design for small screens first, then enhance for large ones                       |
| **Content before decoration**   | The interface serves the content, not the other way around                        |
| **Intentional motion**          | Animations reinforce understanding, they are never purely decorative              |

## Tools and technologies {#tools}

### On the design side

| Tool          | Role                                                          |
| ------------- | ------------------------------------------------------------- |
| **Figma**     | Component creation, prototyping, design-dev handoff           |
| **Storybook** | Interactive component documentation (isolation, visual tests) |
| **Chromatic** | Automated visual regression testing                           |

### On the code side

| Tool                               | Role                                                           |
| ---------------------------------- | -------------------------------------------------------------- |
| **CSS custom properties**          | Store tokens as native CSS variables                           |
| **Tailwind CSS**                   | Utility framework that consumes tokens through `@theme`        |
| **CVA** (Class Variance Authority) | Define component variants in a type-safe way                   |
| **Radix UI**                       | Accessible component primitives (Dialog, Tooltip, Dropdown...) |
| **shadcn/ui**                      | Collection of ready-to-use Radix + Tailwind components         |

> **Note**: shadcn/ui is not a classic library (no `npm install`). You copy the components into your project and adapt them. This gives you full control over the code.

### Color spaces

The choice of color space affects the quality of palettes:

| Space         | Advantage                            | Drawback                    |
| ------------- | ------------------------------------ | --------------------------- |
| `hex` / `rgb` | Universal, simple                    | Not perceptually uniform    |
| `hsl`         | Intuitive (hue-saturation-lightness) | Lightness is not perceptual |
| **`oklch`**   | Perceptually uniform, P3 gamut       | Less intuitive at first     |

**oklch** is recommended today because two colors with the same `L` (lightness) value **really** have the same perceived brightness, whatever their hue angle. This simplifies the creation of accessible palettes.

## Project structure {#structure}

A design system in a web project usually takes shape in this organization:

```
src/
├── styles/
│   └── globals.css          Tokens (custom properties, themes)
├── components/
│   ├── ui/                  Atomic components (Button, Card, Badge...)
│   ├── layout/              Structure (Nav, Footer, Sidebar...)
│   └── sections/            Assemblies (Hero, Features, Pricing...)
├── lib/
│   └── utils.ts             Utility functions (cn(), formatDate()...)
└── hooks/
    └── use-media-query.ts   Hooks for responsiveness
```

Separating `ui/` (context-independent components) from `sections/` (components tied to a page) keeps components truly reusable.

## Going further {#next}

- [Colors and color spaces](/en/help/design/colors) — oklch, palettes, light/dark themes
- [Web typography](/en/help/design/typography) — fonts, loading, type scale
- [Web accessibility](/en/help/design/accessibility) — WCAG, ARIA, keyboard navigation
- [Animations and transitions](/en/help/design/animations) — motion, performance, motion design
- [Layout and responsive](/en/help/design/layout) — grids, flexbox, breakpoints
- [UI components](/en/help/design/components) — architecture, variants, primitives
- [User interactions](/en/help/design/interactions) — feedback, microinteractions, shortcuts
