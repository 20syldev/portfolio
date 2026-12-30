---
description: "My website, with information about my projects."
longDescription: "Bilingual portfolio website (French and English) built with Next.js 16, Tailwind CSS 4 and Radix UI. Responsive design with light/dark mode, smooth animations, a help center, easter eggs and advanced customization modes."
---

## About {#about}

This site was created to give a clear and professional presentation of my projects and skills.
You can find information about my career, my skills and my experience.
Beyond a simple portfolio, it ships with many customization features, interactive animations and a few secrets to discover.
It exists in French and in English, and its code is on [github.com/20syldev/portfolio](https://github.com/20syldev/portfolio).

## Features {#features}

The design uses **Next.js 16** (App Router) with **Tailwind CSS 4** and **Radix UI** for the components.

**Navigation:**

- **2D scrolling**: horizontal navigation between 3 tabs (Home, Projects, Career) and vertical navigation between sections
- Support for **mouse wheel**, keyboard **arrow keys**, trackpad swipe and, away from the home tab, **touch swipe**
- **Section indicators**: vertical pills that stretch according to the active section
- Instant **page transitions** with an upward slide on every route change

**Customization:**

- **9 fonts** available (including Lexend, recommended for dyslexia) with real-time preview
- Adjustable **global font size** from 80% to 180% with a slider
- Light, dark or automatic **theme** following the system preferences
- All settings persist between visits via `localStorage`

**Accessibility:**

- Full **keyboard shortcuts** (listed via `Alt + /`)
- **No-animations mode** that also respects `prefers-reduced-motion`
- Lexend font designed for people with dyslexia

## A modern design {#design}

The site offers a light and a dark mode, which you can choose manually or enable automatically based on your device's preferences.

**Animations and transitions:**

- **Floating navigation bar**: a glass pill on every page, which becomes more opaque when content scrolls underneath it, refracts the background on desktop Chrome and slides off the screen when a page scrolls down on a phone
- **Cascading animations**: child elements appear staggered, creating a wave effect on entry
- **Animated borders**: recent or updated projects show a continuously rotating gradient
- **Shine effect** on the author's name, which sweeps across the text in a loop
- **Directional underline** on links: it slides to the right on hover and leaves in the same direction

**UI details:**

- Custom scrollbars (color, opacity) for the light and dark themes
- Text selection color in **purple** across the whole site
- **Lenis** for smooth scrolling with an exponential easing curve

## Interactions and physics {#interactions}

The logo on the home page is fully **interactive and draggable** with a complete physics engine:

- **Spring** pulling it back to the center with realistic stiffness and damping
- **Bounces** off the 4 edges of the window with partial conservation of energy
- **Pendulum rotation** while it is being moved, with a gradual return to zero on release
- **Velocity history** over 80 ms for a realistic throw on release

Around the logo, 4-pointed star-shaped **sparkles** appear periodically, scatter, then fade out. They stop while the logo is being moved.

The hero description uses a **3D rotation effect**: several text variants scroll every 5 seconds with a cascading `rotateX` animation, and the width of each word smoothly readjusts.

## Easter eggs {#easter-eggs}

The site hides several secrets to discover — some are obvious, others much less so.

**Matrix rain:**
Entering the **Konami code** (↑ ↑ ↓ ↓ ← → ← → B A) triggers a green rain of Japanese and hexadecimal characters, Matrix style. The theme automatically switches to dark. On mobile, there are other ways to trigger it...

**Black hole:**
If you manage to bounce the logo off all **4 edges** of the window quickly, the elements of the page are sucked into a single point, the theme flips, then a victory screen appears. On a touch screen, a gesture with **5 fingers** on the logo has the same effect.

**Command palette:**
If you search for your first name in the palette (`Ctrl + K`), you might get a surprise... if your name is Sylvain.

**Hidden font:**
A **double-click** on the name "Sylvain L." in the navigation bar directly opens the font selector. Clicking the same name in the hero section works too.

## Special modes {#modes}

Three modes can be enabled on the fly with keyboard shortcuts:

- **`Alt + X` — X-Ray mode**: adds colored outlines on every DOM element, with a different color per nesting level. An "X-RAY" badge appears at the bottom of the screen.
- **`Alt + C` — Custom cursor**: replaces the system cursor with a dot and a ring that follows with a slight delay, creating a smooth trailing effect.
- **`Alt + M` — No-animations mode**: instantly turns off all the animations and transitions of the site, including the sparkles and the logo physics.

## Command palette {#command}

The command palette (`Ctrl + K` or `Cmd + K`) gives quick access to all the pages and features:

- **Navigation** to the sections, the projects and the internal pages
- **Customization** (theme, font, size, cursor, animations)
- **Keyboard shortcuts**: full list available via `Alt + /`
- **Random documentation**: a dice button rolls a new random suggestion from all the docs
- **Language**: a dedicated group opens the same page in the other language
- When scrolling in the palette, the layout **widens** and switches to two columns
- When hovering a project or a doc, a **preview card** appears on the right

## Two languages {#languages}

French stays at the root of the site and English lives under `/en`. Every page has its twin: the projects, the guides of the help center and the tech watch articles are markdown files that each have an English version.
The language link in the footer and the Language group of the palette lead to the twin of the page you are on, and your choice is remembered.

A browser that asks for English and not for French is sent once from the French home page to `/en`, with a small message to go back. One that asks for both stays on the French site, and robots are never redirected.
The generation fails when a twin drifts from its French page: same sections and anchors, same code blocks, same tables, same images and same links.

## Pages and routes {#routes}

Some routes are not reachable from the main navigation, but can still be used directly by URL:

- `/contact`: opens the contact window directly, handy for sharing the link (`/me` forwards to it)
- `/cv`: shows the resume as HTML, and its PDF version is generated from the same page on every deployment
- `/stats`: a live metrics page — API latency, FPS, load time, JS memory, number of DOM nodes
- `/help`: the help center, with more than a hundred guides on Git, SSH, GPG, pfSense, cryptography and many other topics
- `/tech`, `/certifications`, `/badges`, `/completion`, `/labs`, `/articles` and `/contributions`: the technologies and the achievements
- `/discord`, `/git`, `/status` and every project ID (`/moxon`, `/docs`...)

## Performance and search engines {#seo}

The site is a static export, served by GitHub Pages. PageSpeed Insights gives 100 in performance, accessibility, best practices and SEO on the pages tested, on mobile as well as on desktop.
Every page declares its canonical address and its twin in the other language, the sitemap lists both versions, and after every deployment the pages that changed are sent to [IndexNow](https://www.indexnow.org), so that Bing, Yandex and the other engines that support it hear about them at once.
