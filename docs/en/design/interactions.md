---
title: User interactions
description: Microinteractions, feedback, keyboard shortcuts, drag-to-scroll, custom cursors, command palettes and easter eggs in web interfaces.
---

## What is an interaction? {#intro}

An **interaction** is everything that happens between the user and the interface: a click, a hover, a keyboard shortcut, a swipe, a drag. The quality of interactions determines whether an interface feels **alive and responsive** or **heavy and cold**.

**Microinteractions** are the small interactions that punctuate usage: a button's animation on click, the color change of a field in error, the notification that confirms an action. They communicate the state of the system and give the user feedback.

## Anatomy of a microinteraction {#microinteractions}

Dan Saffer (author of _Microinteractions_, O'Reilly) defines four components:

```
Trigger → Rules → Feedback → Loops and modes
```

| Component           | Description                          | Example                                     |
| ------------------- | ------------------------------------ | ------------------------------------------- |
| **Trigger**         | What initiates the interaction       | Click on "Copy"                             |
| **Rules**           | What happens in response             | The email is copied to the clipboard        |
| **Feedback**        | How the user knows it happened       | The icon switches from Copy to Check for 2s |
| **Loops and modes** | Repeated behaviors or special states | After 3 attempts, the button is disabled    |

## Visual feedback {#feedback}

### Interactive states

Every interactive element must have distinct visual states:

```css
/* Button — 5 states */
.button {
    background: var(--primary);
} /* default */
.button:hover {
    background: var(--primary/90%);
} /* hover */
.button:active {
    transform: scale(0.97);
} /* click */
.button:focus-visible {
    outline: 3px solid var(--ring);
} /* keyboard focus */
.button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
} /* disabled */
```

### Hover effects

A well-designed hover prepares the user for the action that follows:

```css
/* Elevation — indicates the element is clickable */
.card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
}

/* Glow — indicates a special state (new, active) */
.card[data-status="new"]:hover {
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
}
```

### Action confirmation

For reversible actions (copy, add to cart), show a temporary visual confirmation:

```tsx
const [copied, setCopied] = useState(false);

function handleCopy() {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
}

// In the render
{
    copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />;
}
```

## Keyboard navigation {#keyboard}

A well-designed interface can be navigated entirely with the keyboard. Keyboard shortcuts improve the productivity of advanced users.

### Common shortcuts

| Shortcut                | Common action                        |
| ----------------------- | ------------------------------------ |
| **Ctrl+K** / **Cmd+K**  | Open a command palette               |
| **Esc**                 | Close a dialog / cancel              |
| **Enter**               | Confirm / select                     |
| **Tab** / **Shift+Tab** | Navigate between focusable elements  |
| **Space**               | Activate a button / check a box      |
| **Arrow keys**          | Navigate in a list, a slider, tabs   |
| **?**                   | Show help or the available shortcuts |

### Implementation in React

```typescript
useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
        // Ctrl+K / Cmd+K — ignore if inside an input field
        if ((event.ctrlKey || event.metaKey) && event.key === "k") {
            event.preventDefault();
            openCommandPalette();
        }

        // Escape — close the active dialog
        if (event.key === "Escape") {
            closeActiveDialog();
        }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
}, []);
```

> **Note**: Always use `event.preventDefault()` for shortcuts that redefine native browser actions (Ctrl+S, Ctrl+F…). Without it, the browser action will fire in addition to yours.

## Command palette {#palette}

The **command palette** (popularized by VS Code and Linear) is a universal navigation tool accessible with Ctrl+K. It lets you search for and run any action without leaving the keyboard.

```
┌─────────────────────────────────────────────┐
│  Search…                                    │
├─────────────────────────────────────────────┤
│  Navigation                                 │
│    Home                               ↵     │
│    Projects                           ↵     │
│  Settings                                   │
│    Dark theme                      Alt+T    │
│    Animations                      Alt+M    │
└─────────────────────────────────────────────┘
```

The **cmdk** library (React) makes it easy to implement an accessible palette with built-in fuzzy search and keyboard navigation.

### Accent-insensitive search

For a better experience in French, normalize accents before comparing:

```typescript
function normalizeStr(str: string): string {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // removes diacritics
        .toLowerCase();
}

// "securite" finds "Sécurité", "cryptographie" finds "Cryptographie"
const matches = items.filter((item) => normalizeStr(item.label).includes(normalizeStr(query)));
```

## Custom cursor {#cursor}

A custom cursor can strengthen a site's visual identity, but it has to be implemented properly:

```css
/* Hide the native cursor */
.custom-cursor-active {
    cursor: none !important;
}
.custom-cursor-active *,
.custom-cursor-active *::before,
.custom-cursor-active *::after {
    cursor: none !important;
}
```

```typescript
// Two elements: a precise dot + a follower circle with a delay
const dot = { x: 0, y: 0 };
const circle = { x: 0, y: 0 };

function animate() {
    // Linear interpolation (lerp) — 15% of the distance per frame
    circle.x += (dot.x - circle.x) * 0.15;
    circle.y += (dot.y - circle.y) * 0.15;

    // Update the CSS positions
    dotEl.style.transform = `translate(${dot.x}px, ${dot.y}px)`;
    circleEl.style.transform = `translate(${circle.x}px, ${circle.y}px)`;

    requestAnimationFrame(animate);
}
```

> **In practice**: Always provide a way to disable the custom cursor (keyboard shortcut or setting). On touch devices, disable it automatically by detecting `ontouchstart`.

## Drag-to-scroll {#drag}

**Drag-to-scroll** turns a scrollable container into a carousel that can be dragged with the mouse, often more intuitive than navigation arrows.

```typescript
function useDragScroll(ref: React.RefObject<HTMLElement>) {
    const state = useRef({ isDragging: false, startX: 0, scrollLeft: 0 });

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        function onMouseDown(e: MouseEvent) {
            state.current = {
                isDragging: true,
                startX: e.pageX - el.offsetLeft,
                scrollLeft: el.scrollLeft,
            };
            el.style.cursor = "grabbing";
        }

        function onMouseMove(e: MouseEvent) {
            if (!state.current.isDragging) return;
            const x = e.pageX - el.offsetLeft;
            const walk = (x - state.current.startX) * 1.5; // speed multiplier
            el.scrollLeft = state.current.scrollLeft - walk;
        }

        function onMouseUp() {
            state.current.isDragging = false;
            el.style.cursor = "grab";
        }

        el.addEventListener("mousedown", onMouseDown);
        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);

        return () => {
            el.removeEventListener("mousedown", onMouseDown);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };
    }, []);
}
```

### Touch and direction locking

On mobile, you need to detect the direction of the first movement to avoid blocking vertical scroll:

```typescript
let lockAxis: "x" | "y" | null = null;

function onTouchMove(e: TouchEvent) {
    const dx = Math.abs(e.touches[0].clientX - startX);
    const dy = Math.abs(e.touches[0].clientY - startY);

    if (!lockAxis) {
        lockAxis = dx > dy ? "x" : "y";
    }

    if (lockAxis === "x") {
        e.preventDefault(); // horizontal scroll of the carousel
        el.scrollLeft = startScrollLeft - (e.touches[0].clientX - startX);
    }
    // lockAxis === "y" → let the page scroll happen
}
```

## Easter eggs {#easter}

**Easter eggs** are hidden interactions that reward users' curiosity. They create an emotional bond with the product and often become conversation topics.

| Type                 | Example                                     | Trigger               |
| -------------------- | ------------------------------------------- | --------------------- |
| **Key sequence**     | Konami Code (↑↑↓↓←→←→BA)                    | Video game fans       |
| **Repeated click**   | Tap 7 times quickly on a logo               | Curious mobile users  |
| **Extreme drag**     | Drag an element to the edge → visual effect | Users who explore     |
| **Hidden text**      | Type a word in a search                     | Users who test things |
| **Shake the device** | Trigger an effect via the accelerometer     | Mobile users          |

### Konami Code in JavaScript

```typescript
const KONAMI = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
];

let sequence: string[] = [];

window.addEventListener("keydown", (e) => {
    sequence = [...sequence, e.key].slice(-KONAMI.length);
    if (sequence.join(",") === KONAMI.join(",")) {
        triggerEasterEgg();
    }
});
```

> **Note**: Easter eggs should remain gentle surprises — never intrusive, always optional, easy to ignore. They must not interfere with normal use of the site.

## Particles and visual effects {#particles}

Particles (confetti, sparkles, fireworks) reinforce feedback on important actions (success, achievement).

```css
/* Star particle with CSS clip-path */
.sparkle {
    background: oklch(0.6 0.2 280);
    clip-path: polygon(50% 0%, 60% 35%, 100% 50%, 60% 65%, 50% 100%, 40% 65%, 0% 50%, 40% 35%);
    animation: sparkle-out 0.8s ease-out forwards;
    pointer-events: none;
    position: absolute;
    height: 10px;
    width: 10px;
}

@keyframes sparkle-out {
    0% {
        transform: scale(0) rotate(0deg) translate(0, 0);
        opacity: 0;
    }
    20% {
        transform: scale(1.2) rotate(45deg);
        opacity: 1;
    }
    100% {
        transform: scale(0) rotate(90deg) translate(var(--dx), var(--dy));
        opacity: 0;
    }
}
```

Random positions and directions are passed through the **CSS custom properties** `--dx` and `--dy`, generated in JavaScript.

## Going further {#next}

- [UI components](/en/help/design/components) — hover states, feedback in components
- [CSS animations and transitions](/en/help/design/animations) — microinteractions, timing
- [Web accessibility](/en/help/design/accessibility) — keyboard, focus, ARIA
- [Layout and responsive design](/en/help/design/layout) — scroll, drag, carousel
