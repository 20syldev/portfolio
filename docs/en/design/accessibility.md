---
title: Web accessibility
description: WCAG standards, semantic HTML, ARIA attributes, keyboard navigation, reduced motion and testing tools for inclusive interfaces.
---

## What is web accessibility? {#intro}

**Web accessibility** (often abbreviated **a11y** — 11 letters between the "a" and the "y") is the ability of a site to be used by everyone, including people who:

- Navigate with the **keyboard** only (no mouse)
- Use a **screen reader** (NVDA, VoiceOver, JAWS)
- Have a **visual impairment** (color blindness, low vision)
- Are sensitive to **animations** and on-screen motion
- Use browser **zoom** or **enlarged fonts**

In France, the law requires public sites to comply with the **RGAA** (Référentiel Général d'Amélioration de l'Accessibilité), itself based on WCAG. For private sites, it is a good practice and often a legal obligation that is being phased in.

## The WCAG standard {#wcag}

**WCAG** (Web Content Accessibility Guidelines), published by the W3C, defines accessibility criteria organized around four principles (the acronym **POUR**):

| Principle          | Description                                                     | Examples                                                 |
| ------------------ | --------------------------------------------------------------- | -------------------------------------------------------- |
| **Perceivable**    | Information is presented in a way that everyone can perceive it | Alt text on images, captions on videos                   |
| **Operable**       | The interface can be used without a mouse                       | Keyboard navigation, visible focus, no keyboard traps    |
| **Understandable** | Content and behavior are predictable                            | Explicit labels, clear error messages, declared language |
| **Robust**         | Content works with current and future assistive technologies    | Valid HTML, well-used ARIA                               |

There are three conformance levels: **A** (minimum), **AA** (recommended), **AAA** (optimal). Most organizations aim for level AA.

## Semantic HTML {#semantic}

The first rule of accessibility: **use the right HTML elements**. A semantic element communicates its role to assistive technologies with no extra configuration.

```html
<!-- Non-semantic — the screen reader doesn't know it's a button -->
<div class="btn" onclick="submit()">Send</div>

<!-- Semantic — natively focusable, activated with Space/Enter -->
<button type="submit">Send</button>
```

The page structure elements to use:

| Element         | Semantic role                             |
| --------------- | ----------------------------------------- |
| `<header>`      | Page or section header                    |
| `<nav>`         | Main navigation area                      |
| `<main>`        | Main content (unique per page)            |
| `<article>`     | Self-contained, reusable content          |
| `<section>`     | Thematic section with a heading           |
| `<aside>`       | Complementary content                     |
| `<footer>`      | Page footer                               |
| `<h1>` – `<h6>` | Hierarchical headings (don't skip levels) |

> **Note**: A screen reader can generate a summary of the page from the semantic elements: "Page with 3 navigation regions, 1 main region, 12 sections". Without semantic HTML, this is impossible.

## The page language {#lang}

The `lang` attribute on the `<html>` element is mandatory. It lets screen readers pick the right speech synthesis voice:

```html
<html lang="fr">
    <html lang="en">
        <html lang="fr-CA">
            <!-- Canadian French -->
        </html>
    </html>
</html>
```

If part of the page is in another language, you can declare it locally:

```html
<p>The French word <span lang="fr">bonjour</span> means...</p>
```

## ARIA attributes {#aria}

**ARIA** (Accessible Rich Internet Applications) is a set of HTML attributes that complement native semantics for complex components. Golden rule: **only use ARIA when native HTML isn't enough**.

### The most common attributes

```html
<!-- aria-label — alternative text when the visible label is insufficient -->
<button aria-label="Close the dialog">
    <svg>...</svg>
</button>

<!-- aria-labelledby — associate an existing label in the page -->
<section aria-labelledby="section-title">
    <h2 id="section-title">My projects</h2>
</section>

<!-- aria-describedby — additional description -->
<input aria-describedby="password-help" />
<p id="password-help">The password must contain at least 8 characters.</p>

<!-- aria-hidden — hide from screen readers (decorative) -->
<span aria-hidden="true">★</span>

<!-- aria-live — announce dynamic changes -->
<div aria-live="polite" aria-atomic="true">Search results updated: 42 items</div>

<!-- aria-expanded — state of a collapsible element -->
<button aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>
    ...
</ul>
```

### ARIA roles

When creating a custom component that imitates a native element:

```html
<!-- Custom tabs -->
<div role="tablist">
    <button role="tab" aria-selected="true" aria-controls="panel-1">Tab 1</button>
    <button role="tab" aria-selected="false" aria-controls="panel-2">Tab 2</button>
</div>
<div role="tabpanel" id="panel-1">Content of tab 1</div>
```

> **Note**: Libraries like Radix UI correctly implement all of these ARIA attributes in their primitives. This is one of the major advantages of using accessible components rather than building your own from scratch.

## Text for screen readers {#sr}

Some visual elements need a text label for screen readers, without that text being visible on screen. The `sr-only` (screen-reader only) class positions the text off-screen:

```css
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
```

```html
<!-- Icon button with no visible text -->
<button>
    <svg aria-hidden="true"><!-- icon --></svg>
    <span class="sr-only">Delete this item</span>
</button>
```

Never use `display: none` or `visibility: hidden` for content meant for screen readers — these properties hide it from assistive technologies too.

## Keyboard navigation {#keyboard}

### Visible focus

Every interactive element must be **focusable** and show a **visible focus indicator**. Removing the default outline without a replacement is a frequent accessibility mistake:

```css
/* Never do this */
*:focus {
    outline: none;
}

/* Customize the outline without removing it */
*:focus-visible {
    outline: 3px solid oklch(0.6 0.2 280);
    outline-offset: 2px;
    border-radius: 4px;
}
```

The `:focus-visible` pseudo-class only shows the outline during keyboard navigation (not on click), which avoids visually annoying outlines with a mouse while preserving keyboard accessibility.

### Tab order

The focus order must follow the **visual and logical order** of the content. CSS Flexbox and Grid can create a visual order that differs from the DOM order — make sure they match, or use `tabindex` carefully.

```html
<!-- tabindex="0" — makes an element focusable in the natural order -->
<div tabindex="0" role="button">Custom clickable element</div>

<!-- tabindex="-1" — focusable programmatically but not with the keyboard -->
<div tabindex="-1" id="dialog-title">Dialog title</div>
```

> **In practice**: avoid positive `tabindex` (`tabindex="1"`, `tabindex="2"`...) — it creates an artificial focus order that is hard to maintain.

### Keyboard traps

A **modal** component (dialog, drawer) must **trap focus** inside while it is open — the user must not be able to tab to the content behind the modal. On close, focus must return to the element that opened the modal.

Radix UI handles this behavior automatically in its Dialog and Popover primitives.

## Reduced motion {#reducedMotion}

Some users are sensitive to animations — vertigo, epilepsy, migraines. The operating system exposes a `prefers-reduced-motion` preference that CSS can read:

```css
/* By default: animations enabled */
.card {
    transition: transform 0.3s ease;
}

/* Reduced motion: disable or simplify animations */
@media (prefers-reduced-motion: reduce) {
    .card {
        transition: none;
    }

    /* Or rather: replace with a minimal animation */
    .card {
        transition: opacity 0.1s;
    }
}
```

> **Note**: The recommendation is not to **remove everything** when motion is reduced, but to replace movement animations (translate, scale) with simple fades (opacity). Motion is what bothers people, not transitions in general.

In JavaScript, you can read this preference:

```typescript
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
```

## Structured data {#schema}

**Structured data** (JSON-LD, Schema.org) lets search engines and assistive technologies understand the content of the page:

> **Note**: `@id` values with a fragment (`#website`, `#person`) are entity identifiers internal to the JSON-LD graph — they don't have to match HTML anchors in the DOM. They only serve to link nodes together and to let Google identify the same entities across several pages of the site.

```html
<script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": "https://example.com/#website",
                "url": "https://example.com",
                "name": "First Last",
                "description": "Site description.",
                "inLanguage": "en-US",
                "author": { "@id": "https://example.com/#person" }
            },
            {
                "@type": "Person",
                "@id": "https://example.com/#person",
                "name": "First Last",
                "url": "https://example.com",
                "email": "contact@example.com",
                "jobTitle": "Full Stack Developer",
                "worksFor": { "@type": "Organization", "name": "Company" },
                "alumniOf": { "@type": "EducationalOrganization", "name": "School" },
                "knowsAbout": ["Web development", "Front-end", "Back-end"],
                "sameAs": ["https://github.com/username", "https://linkedin.com/in/username"]
            }
        ]
    }
</script>
```

## Testing tools {#tools}

| Tool                        | Type              | Use                                           |
| --------------------------- | ----------------- | --------------------------------------------- |
| **axe DevTools**            | Browser extension | Automatic audit of ARIA errors                |
| **Lighthouse**              | Chrome DevTools   | Accessibility score with recommendations      |
| **NVDA** (Windows)          | Screen reader     | Real test with keyboard navigation + speech   |
| **VoiceOver** (macOS/iOS)   | Screen reader     | Testing on Apple (Cmd+F5)                     |
| **Wave**                    | Browser extension | Visualization of errors and alerts            |
| **Colour Contrast Checker** | Online            | Checking WCAG ratios                          |
| **Tab key**                 | Keyboard          | Navigate your own interface with the keyboard |

The last tool (the Tab key) is the simplest and often the most revealing: navigating your own site without a mouse immediately exposes focus trap problems, tab order issues and missing affordances.

## Going further {#next}

- [Web typography](/en/help/design/typography) — text size, fonts for dyslexia
- [Colors and color spaces](/en/help/design/colors) — WCAG contrast ratios
- [Animations and transitions](/en/help/design/animations) — prefers-reduced-motion
- [User interactions](/en/help/design/interactions) — keyboard shortcuts, feedback
