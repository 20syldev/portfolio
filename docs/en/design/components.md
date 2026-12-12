---
title: UI components
description: Component architecture, atomic design system, the CVA pattern, accessible Radix UI primitives, shadcn/ui and variant management.
---

## What is a UI component? {#intro}

A **UI component** is a reusable block of code that encapsulates part of the interface: its appearance, its behavior and its accessibility. A button, a card, a dialog, a tooltip — each one is a component.

The goal of a good component architecture: **assemble complex interfaces from simple, consistent building blocks**, without recreating the same elements on every page.

## Atomic design {#atomic}

**Atomic design** (Brad Frost, 2013) is a methodology of components organized in levels of increasing complexity:

```
Atoms        →   basic HTML elements + styles (Button, Input, Badge, Icon)
Molecules    →   simple groups of atoms (SearchBar = Input + Button)
Organisms    →   complex sections (Header = Nav + SearchBar + Avatar)
Templates    →   layouts without real data
Pages        →   templates with real data
```

In practice, most modern design systems simply distinguish:

- **Atomic components** — buttons, fields, badges, tooltips
- **Compound components** — dialogs, dropdowns, accordions
- **Layout components** — nav, footer, sidebar
- **Page components** — hero, features, pricing sections

## Primitives vs full components {#primitives}

### Accessible primitives

A **primitive** is an unstyled component that provides only behavior and accessibility. **Radix UI** is the reference for React primitives:

```tsx
import * as Dialog from "@radix-ui/react-dialog";

// Unstyled primitive — behavior and ARIA are handled
<Dialog.Root>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.Description>Description</Dialog.Description>
            <Dialog.Close>Close</Dialog.Close>
        </Dialog.Content>
    </Dialog.Portal>
</Dialog.Root>;
```

Radix UI automatically handles: focus trap, closing with Escape, `aria-modal`, `aria-labelledby`, scroll management, portal into `<body>`.

### shadcn/ui — primitives + style

**shadcn/ui** is a collection of components built on Radix UI + Tailwind CSS. Unlike a classic library, the components are **copied into your project** and you modify them freely:

```bash
npx shadcn@latest add button dialog tooltip
```

The generated files are in `src/components/ui/` — you can edit them like any other file in the project.

Advantages: full control, no dependency to keep up to date, accessible by default thanks to Radix.

## The CVA pattern {#cva}

**Class Variance Authority (CVA)** manages component variants in a type-safe way. It generates a function that returns the right Tailwind classes depending on the props.

```typescript
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
    // Base classes — always present
    "inline-flex items-center justify-center rounded-md font-medium transition-all",
    {
        variants: {
            variant: {
                default:     "bg-primary text-primary-foreground hover:bg-primary/90",
                outline:     "border border-input bg-background hover:bg-accent",
                ghost:       "hover:bg-accent hover:text-accent-foreground",
                destructive: "bg-destructive text-white hover:bg-destructive/90",
            },
            size: {
                sm:   "h-8 px-3 text-xs",
                md:   "h-9 px-4 text-sm",
                lg:   "h-10 px-6 text-base",
                icon: "h-9 w-9",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "md",
        },
    }
);

// TypeScript automatically infers the prop types
type ButtonProps = VariantProps<typeof buttonVariants> & {
    children: React.ReactNode;
    className?: string;
};

export function Button({ variant, size, className, children }: ButtonProps) {
    return (
        <button className={buttonVariants({ variant, size, className })}>
            {children}
        </button>
    );
}
```

### The cn() function

`cn()` combines `clsx` (logical conditions) and `tailwind-merge` (Tailwind conflict resolution) in a single function:

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Usage
cn("px-4 py-2", isActive && "bg-primary", className);
// tailwind-merge resolves conflicts: cn("p-2", "p-4") → "p-4"
```

## Compound components {#compound}

**Compound components** expose several sub-components linked by a shared context. This is the pattern shadcn/ui uses for Card, Dialog, Command…

```tsx
// Example: compound Card
<Card>
    <CardHeader>
        <CardTitle>My project</CardTitle>
        <CardDescription>A description</CardDescription>
    </CardHeader>
    <CardContent>
        <p>Content…</p>
    </CardContent>
    <CardFooter>
        <Button>Action</Button>
    </CardFooter>
</Card>
```

Each sub-component (`CardHeader`, `CardTitle`…) has access to the parent's context and can adapt without the consumer having to pass explicit props.

## Accordion without JavaScript {#collapsible}

An elegant technique to animate the height of an accordion without knowing the exact height of the content:

```css
/* Outer container */
.collapsible {
    display: grid;
    grid-template-rows: 0fr; /* closed: height 0 */
    transition: grid-template-rows 0.3s ease;
}
.collapsible.open {
    grid-template-rows: 1fr; /* open: natural height */
}

/* Inner child — required for overflow to work */
.collapsible-inner {
    overflow: hidden;
}
```

This technique relies on the fact that `grid-template-rows: 0fr` cuts the height to 0 even if the content is larger. It is **animatable** (unlike `height: auto`) and needs no JavaScript to compute the height.

## The asChild pattern {#aschild}

The **asChild** pattern (via Radix `Slot`) lets you merge a component's props with its child, instead of creating an extra wrapper element:

```tsx
// Without asChild — creates a nested <button> + <a>
<Button>
    <a href="/projects">View the projects</a>
</Button>

// With asChild — the Button's props are merged with the <a>
<Button asChild>
    <a href="/projects">View the projects</a>
</Button>
```

`asChild` is particularly useful for combining the styles of a `Button` with the semantics of a `<a>` link or a router component (Next.js `Link`).

## Skeleton screens {#skeleton}

**Skeleton screens** replace generic spinners with the visual structure of the content while it loads. They give a better perception of performance.

```tsx
// While loading
function ProjectCardSkeleton() {
    return (
        <div className="card p-4 space-y-3">
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-5/6 rounded" />
        </div>
    );
}

// Data loaded
function ProjectCard({ project }) {
    return (
        <div className="card p-4">
            <h3>{project.name}</h3>
            <p>{project.description}</p>
        </div>
    );
}
```

```css
.skeleton {
    background: linear-gradient(
        90deg,
        var(--muted) 25%,
        var(--muted-foreground/20%) 50%,
        var(--muted) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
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

## Notifications and toasts {#notifications}

**Toasts** (short-lived notifications) follow precise UX rules:

| Rule            | Description                                                |
| --------------- | ---------------------------------------------------------- |
| **Duration**    | 4–8 seconds depending on importance                        |
| **Position**    | Bottom-right (desktop), bottom-center (mobile)             |
| **Stacking**    | Maximum 3 simultaneous toasts                              |
| **Dismissible** | Always a close button                                      |
| **Type**        | Success (green), error (red), info (blue), warning (amber) |

Toasts must be announced to screen readers via `aria-live="polite"` (for information) or `aria-live="assertive"` (for urgent errors).

## Going further {#next}

- [Colors and color spaces](/en/help/design/colors) — tokens in CVA variants
- [CSS animations and transitions](/en/help/design/animations) — component enter/exit
- [Web accessibility](/en/help/design/accessibility) — ARIA, focus management, Radix
- [User interactions](/en/help/design/interactions) — feedback, hover states, patterns
