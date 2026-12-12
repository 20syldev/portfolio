---
title: CSS animations and transitions
description: Web motion design principles, CSS keyframes, transitions, performance, smooth scrolling, prefers-reduced-motion and animation libraries.
---

## Why animate an interface {#intro}

A well-designed animation isn't decorative — it **communicates**. It helps the user understand what just happened, what is about to happen, and how elements relate to each other.

Animations are used to:

- **Give feedback** — a button that presses down shows it has been clicked
- **Direct attention** — a notification that slides in from the edge catches the eye without an abrupt interruption
- **Show relationships** — an element that "flies" from a list to a cart shows the link between the two
- **Reduce surprise** — a dialog that fades in feels less aggressive than an instant appearance

> **Note**: The golden rule: **if you have to explain the animation, it isn't working**. A good animation is natural and transparent.

## CSS transitions {#transitions}

**Transitions** animate an element from one state to another when a property changes (hover, focus, class added...).

```css
/* Syntax */
transition: property duration easing delay;

/* Examples */
.card {
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
}
.card:hover {
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    transform: translateY(-4px);
}

/* Multiple transitions */
.button {
    transition:
        background-color 0.15s ease,
        transform 0.1s ease,
        color 0.15s ease;
}
```

### Properties to animate (and to avoid)

The browser can animate some properties without recalculating the whole layout (**composite-only**), which is much more performant:

| Property                               | Cost           | Recommendation        |
| -------------------------------------- | -------------- | --------------------- |
| `transform` (translate, scale, rotate) | Very low       | Prefer                |
| `opacity`                              | Very low       | Prefer                |
| `filter`                               | Low            | Acceptable            |
| `background-color`, `color`            | Medium (paint) | Limit                 |
| `width`, `height`, `padding`           | High (layout)  | Avoid if possible     |
| `top`, `left`, `margin`                | High (layout)  | Avoid — use transform |

```css
/* Expensive — triggers a layout recalculation */
.menu {
    transition: height 0.3s ease;
}

/* Performant — composite only */
.menu {
    transform: scaleY(0);
    transform-origin: top;
    transition:
        transform 0.3s ease,
        opacity 0.3s ease;
}
.menu.open {
    transform: scaleY(1);
    opacity: 1;
}
```

## CSS keyframes {#keyframes}

**Keyframe animations** define a sequence of states the element goes through. Unlike transitions, they start automatically and can loop.

```css
@keyframes fade-in {
    from {
        transform: translateY(10px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}

@keyframes pulse {
    0%,
    100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.05);
    }
}

/* Usage */
.notification {
    animation: fade-in 0.4s ease forwards;
}

.badge-loading {
    animation: pulse 1.5s ease-in-out infinite;
}
```

### Animation parameters

```css
animation: keyframe-name /* @keyframes to use */ duration /* how long */ easing /* speed curve */
    delay /* delay before starting */ iterations /* number of repetitions (infinite) */ direction
    /* normal, reverse, alternate */ fill-mode /* forwards, backwards, both */ play-state; /* running, paused */
```

`fill-mode: forwards` is crucial for entrance animations: without it, the element returns to its initial state when the animation ends.

## Easing curves {#easing}

**Easing** (the acceleration curve) is what makes the difference between a natural animation and a mechanical one. In physics, nothing starts or stops instantly.

| Easing              | Description                   | Typical use                         |
| ------------------- | ----------------------------- | ----------------------------------- |
| `linear`            | Constant speed                | Continuous rotations, progress bars |
| `ease`              | Starts fast, slows gently     | General transitions                 |
| `ease-in`           | Starts slowly, accelerates    | Elements leaving the screen         |
| `ease-out`          | Starts fast, slows down       | Elements entering the screen        |
| `ease-in-out`       | Slow at the start and the end | Symmetric transitions               |
| `cubic-bezier(...)` | Custom curve                  | Spring effects, bounces             |

```css
/* Spring effect — starts fast and gradually slows down */
transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);

/* Bounce effect */
transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
```

The **cubic-bezier.com** site lets you visualize and create custom curves.

## Enter and exit animations {#transitions}

Enter and exit animations of UI components (dialogs, tooltips, notifications) follow a classic pattern:

```
Enter: opacity 0 + translateY(8px)  →  opacity 1 + translateY(0)
Exit:  opacity 1 + translateY(0)    →  opacity 0 + translateY(8px)
```

Libraries like **tw-animate-css** or **Framer Motion** offer these animations as utility classes:

```html
<!-- tw-animate-css -->
<div class="animate-in fade-in-0 slide-in-from-bottom-2 duration-200">Dialog content</div>
```

### Stagger — cascading entrances

**Stagger** applies a progressive delay to the elements of a list, creating a cascading entrance effect that is easier to follow than a simultaneous appearance:

```css
/* Pure CSS — delay per nth-child */
.list-item {
    animation: fade-in 0.4s ease forwards;
    opacity: 0;
}
.list-item:nth-child(1) {
    animation-delay: 0.05s;
}
.list-item:nth-child(2) {
    animation-delay: 0.1s;
}
.list-item:nth-child(3) {
    animation-delay: 0.15s;
}
/* ... */
```

In JavaScript, it can be computed dynamically:

```typescript
items.forEach((item, index) => {
    item.style.animationDelay = `${index * 50}ms`;
    item.classList.add("animate-in");
});
```

## Smooth scrolling {#scroll}

Smooth scrolling replaces the instant jump of native scrolling with a gentle animation. In CSS, it's one line:

```css
html {
    scroll-behavior: smooth;
}
```

For more control (custom easing, keyboard support, handling of navigation keys), JavaScript libraries are available:

**Lenis** is a popular option, lightweight and respectful of native scrolling:

```typescript
import Lenis from "lenis";

const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
});

function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
```

> **In practice**: Smooth scrolling improves the feel of a page, but it can interfere with accessibility if poorly configured. Always check that keyboard navigation still works.

## Loading animations {#loading}

Loading states need animations to show that the interface is active:

**Skeleton screens** — show the structure of the page while the data loads, rather than a generic spinner:

```html
<!-- Card skeleton -->
<div class="card">
    <div class="skeleton h-4 w-3/4 rounded"></div>
    <div class="skeleton h-3 w-full rounded mt-2"></div>
    <div class="skeleton h-3 w-5/6 rounded mt-1"></div>
</div>
```

```css
.skeleton {
    background: linear-gradient(90deg, var(--muted) 25%, oklch(0.9 0 0) 50%, var(--muted) 75%);
    animation: shimmer 1.5s infinite;
    background-size: 200% 100%;
}

@keyframes shimmer {
    from {
        background-position: 200% center;
    }
    to {
        background-position: -200% center;
    }
}
```

## Prefers-reduced-motion {#motion}

Some users (epilepsy, vertigo, migraines) are sensitive to animations. The browser exposes the system preference:

```css
/* Disable animations according to the preference */
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-iteration-count: 1 !important;
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
    }
}
```

The right approach is to **design with animations first**, then reduce or remove them:

```css
/* Default: full animation */
.dialog-overlay {
    animation: fade-in 0.3s ease;
}

@media (prefers-reduced-motion: reduce) {
    /* Reduction: keep visibility, remove motion */
    .dialog-overlay {
        animation: none;
        opacity: 1;
    }
}
```

## Animation libraries {#libraries}

| Library            | Approach           | Use                              |
| ------------------ | ------------------ | -------------------------------- |
| **CSS keyframes**  | Pure CSS           | Simple and repetitive animations |
| **tw-animate-css** | Tailwind classes   | UI component enter/exit          |
| **Framer Motion**  | React, declarative | Complex animations, drag, layout |
| **GSAP**           | JavaScript         | Advanced animations, timelines   |
| **Lenis**          | JavaScript         | Smooth scroll only               |
| **AutoAnimate**    | HTML attribute     | Automatic list animations        |

> **Note**: Start with pure CSS and only move to a JS library if the animations can't be expressed in CSS. CSS animations are generally more performant because they run on the compositor thread, off the main JavaScript thread.

## Going further {#next}

- [Layout and responsive](/en/help/design/layout) — scroll, containers, breakpoints
- [Web accessibility](/en/help/design/accessibility#reducedMotion) — prefers-reduced-motion
- [User interactions](/en/help/design/interactions) — feedback, hover, microinteractions
- [UI components](/en/help/design/components) — animations in component variants
