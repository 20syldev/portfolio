---
description: "Open-source whiteboard, no account needed, that runs entirely in the browser."
longDescription: "Free, serverless whiteboard built with Next.js 16, React 19 and TypeScript: rounded shapes, arrows that follow shapes, multiple pages, local saving in IndexedDB and PNG, SVG, PDF, Excalidraw and draw.io exports. The app is installable as a PWA and works offline."
---

## About {#about}

Wispen is an **open-source**, **simple** whiteboard that needs **no account**: a blank workspace, an optional grid, and that's it.
There is no subscription, no landing site, no server. The app runs entirely in the browser and documents stay on the user's machine.
The project used to be called **whiteboard**. Its first stable release, **1.0.0**, is live at [wispen.sylvain.sh](https://wispen.sylvain.sh).
The interface is available in French and English, with a light and a dark mode, automatic or manual, and a white or tinted canvas.

## Features {#features}

The editor covers drawing clean diagrams, from the shape to the export:

![Wispen's editor with a demo diagram: rounded shapes, arrows attached to shapes, sticky note, multiple pages and grid](/images/projects/wispen/editor)

- **Shapes** — rectangle, ellipse, diamond, triangle, hexagon, parallelogram, cylinder, star, speech bubble, sticky note, image, free text and pencil, with adjustable corner rounding on shapes that have corners
- **Arrows and lines** — straight, elbow or curved, attached to shapes, which they follow when the shapes are moved, with labels and a choice of arrowheads
- **Text** — sixteen fonts split into five families (sans-serif, serif, handwritten, monospace and display), with size, bold, italic, underline and alignments
- **Pages** — a document contains several, which can be renamed, duplicated and reordered
- **Grid** — dots or lines, with optional snapping, alignment and distribution of elements
- **Command palette** — `Ctrl K` (or `Cmd K` on macOS) opens the command palette, complemented by a context menu and a window listing the keyboard shortcuts

![The properties panel of a selected shape: stroke and fill colors, thickness, stroke style, corner rounding, font, size and text formatting](/images/projects/wispen/selection)

## Saving and exports {#storage}

Every change is saved automatically in **IndexedDB** (via idb-keyval), with several documents available from "My documents": rename, duplicate, delete and download.
A document can also be saved and reopened as a `.wispen` file, a format that the app declares as a file type of the PWA.

![The "My documents" dialog, shown in the French interface: documents saved automatically in the browser (two demo documents), with search, file opening and per-document actions](/images/projects/wispen/documents)

Exports go through a dialog with a preview; the scope offered (selection, page or whole document) depends on the format:

- **PNG** — raster image of the selection or the page, with adjustable scale, margin and background, downloadable or copyable to the clipboard
- **SVG** — vector image of the selection or the page, with an option to embed the fonts for an identical rendering everywhere, downloadable or copyable to the clipboard as SVG code
- **PDF** — one PDF page per exported page (selection, active page or whole document), generated with jsPDF
- **Excalidraw and draw.io** — Excalidraw exports from the page or the selection, draw.io from the page or the whole document (one diagram per page, with shapes and connectors remaining editable); importing `.excalidraw` files opens a new document
- **Wispen file** — the complete document, to reopen and edit later

![The export dialog, with a live preview of the diagram, the six formats (PNG, SVG, PDF, Wispen file, Excalidraw, draw.io), the scope, the scale, the margin and the choice of the rendering theme](/images/projects/wispen/export)

## A plugin system {#plugins}

The engine is built around a plugin API: a plugin is a `WispenPlugin` object that declares its shapes, tools, commands, exports and imports, then registers itself in `src/plugins/index.ts`.
The basic shapes themselves go through this API. Sticky notes, diagram shapes, the Excalidraw bridge (import and export) and the draw.io export are each a separate plugin, and the `CONTRIBUTING.md` guide details how to write a new plugin with a minimal example.

## Installable and offline {#pwa}

Wispen is a **PWA**: it installs like an application and works without a connection thanks to a service worker written in TypeScript and compiled into `public/sw.js`.
When a new version is published, the app offers to reload the page and reminds you that your work is already saved.
The manifest is generated at build time and takes a possible `BASE_PATH` into account, which makes it possible to serve the site from a GitHub Pages subfolder.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19** and **strict TypeScript**, Wispen uses **Tailwind CSS v4** and **shadcn/ui** (Radix primitives through the unified `radix-ui` package).
It also uses next-intl for translations, next-themes for themes, cmdk for the command palette, sonner for notifications, lucide-react for icons and jsPDF for PDF export.
Deployment to GitHub Pages is automated by a workflow on every push to `master`, and the project is released under the **BSD 3-Clause** license.

## Running it {#usage}

The deployment workflow uses Node.js 24 and npm:

- `npm install` — installs the dependencies
- `npm run dev` — starts the development server on `http://127.0.0.1:9456`
- `npm run build` — generates the icons and the service worker, then exports the static site to `out/`
- `npm run start` — serves `out/` on port 9457 to test the production version
- `npm run check` — checks types, ESLint and Prettier
