---
title: Complete Next.js + TypeScript + Tailwind CSS guide
description: Architecture, structure, build and customization of a Next.js project with TypeScript and Tailwind CSS.
---

## Introduction {#intro}

This guide documents how a modern web project based on the **Next.js + TypeScript + Tailwind CSS** stack works from end to end. It relies on the architecture of this portfolio as a concrete example.

### The tech stack

| Technology         | Version | Role                                          |
| ------------------ | ------- | --------------------------------------------- |
| **Next.js**        | 16      | React framework (routing, SSG, static export) |
| **React**          | 19      | UI library (components, hooks, state)         |
| **TypeScript**     | 5       | Static typing                                 |
| **Tailwind CSS**   | 4       | Utility styles                                |
| **Radix UI**       | -       | Accessible components (Dialog, Tooltip, etc.) |
| **Lucide React**   | -       | SVG icons                                     |
| **React Markdown** | 10      | Markdown rendering into React components      |

## Project structure {#structure}

```
portfolio/
├── docs/                    # Markdown files for the docs (help)
│   ├── git/
│   ├── github/
│   ├── linux/
│   └── nextjs/
├── projects/                # Project pages in Markdown
├── veille/                  # Tech watch articles
├── scripts/
│   ├── generate.ts          # Compiles the Markdown into JSON
│   └── icon.ts              # Generates the round signature icons
├── public/                  # Static assets (images, favicon, etc.)
├── src/
│   ├── app/                 # Next.js routes (App Router)
│   ├── components/          # Reusable React components
│   ├── data/                # Typed data + generated JSON
│   ├── hooks/               # Custom React hooks
│   └── lib/                 # Utility functions
├── next.config.ts           # Next.js configuration
├── package.json
├── tsconfig.json
└── postcss.config.mjs       # PostCSS (Tailwind CSS 4)
```

### The key folders

| Folder            | Contents                                                      |
| ----------------- | ------------------------------------------------------------- |
| `docs/`           | Markdown documentation, organized by category and subcategory |
| `projects/`       | Project pages with frontmatter (name, tags, links, etc.)      |
| `veille/`         | Tech watch articles in Markdown                               |
| `scripts/`        | Generation scripts (Markdown data → JSON, icons)              |
| `src/app/`        | Pages and routes of the application                           |
| `src/components/` | React components organized by role                            |
| `src/data/`       | TypeScript interfaces + generated JSON                        |
| `src/hooks/`      | Custom hooks (scroll, API, etc.)                              |
| `src/lib/`        | Utility functions and helpers                                 |

## The routing system {#routing}

Next.js uses the **App Router**: each folder in `src/app/` corresponds to a URL route.

### Main routes

| Route                        | File                                     | Description                    |
| ---------------------------- | ---------------------------------------- | ------------------------------ |
| `/`                          | `app/page.tsx`                           | Home page                      |
| `/help`                      | `app/help/page.tsx`                      | Documentation index            |
| `/help/[category]`           | `app/help/[category]/page.tsx`           | List of the docs in a category |
| `/help/[category]/[...slug]` | `app/help/[category]/[...slug]/page.tsx` | Page of a specific doc         |
| `/projet/[id]`               | `app/projet/[id]/page.tsx`               | Project page                   |
| `/veille/[tech]`             | `app/veille/[tech]/page.tsx`             | Tech watch article             |
| `/card/[id]`                 | `app/card/[id]/page.tsx`                 | Business card                  |

### Dynamic routes

Routes in square brackets `[param]` are dynamic routes. With static export, every dynamic route must define `generateStaticParams()` to indicate which pages to generate:

```tsx
// Example: app/help/[category]/page.tsx
export function generateStaticParams() {
    const categories = getDocCategories();
    return categories.map((category) => ({ category }));
}
```

This function returns all the possible values of the parameter. At build time, Next.js generates an HTML page for each value.

### Catch-all routes

The `[...slug]` route is a **catch-all**: it captures one or more URL segments.

- `/help/github/pages` → `slug = ["pages"]`
- `/help/github/configuration/namecheap` → `slug = ["configuration", "namecheap"]`

This lets a single route handle both simple docs and subcategories.

### Restricting routes

```tsx
export const dynamicParams = false;
```

With this option, only the routes returned by `generateStaticParams()` are valid. Any other URL returns a 404.

## Build and development {#build}

### Available commands

| Command            | Action                                                    |
| ------------------ | --------------------------------------------------------- |
| `npm run dev`      | Generates the data + starts the development server        |
| `npm run build`    | Generates the data + production build + copies the assets |
| `npm run start`    | Serves the `out/` folder locally (build preview)          |
| `npm run generate` | Compiles the Markdown into JSON (data only)               |
| `npm run icon`     | Generates a round icon from a Lucide glyph or an SVG      |
| `npm run check`    | TypeScript check (`tsc --noEmit`)                         |
| `npm run lint`     | ESLint linting                                            |
| `npm run format`   | Code formatting                                           |

### The generation script

The `scripts/generate.ts` script is at the heart of the content system. It:

1. **Reads** all the `.md` files in `docs/`, `projects/` and `veille/`
2. **Parses** the frontmatter (YAML metadata at the top of each file) with `gray-matter`
3. **Extracts** the category from the folder structure
4. **Generates** JSON files in `src/data/`, each in two parts, an index and the content:
    - `docs-index.json` and `docs-content.json`: Documentation
    - `projects-index.json` and `projects-content.json`: Projects
    - `veille-index.json` and `veille-content.json`: Tech watch

The indexes (title, description, slug, images) are imported by the React components. The Markdown content is read only by the server page that displays it, so as not to bloat the JavaScript of every page.

### The build process

```
npm run build
    │
    ├── 1. npm run generate    → Markdown → JSON
    ├── 2. next build          → Compilation + HTML generation
    └── 3. cp -r legacy out/   → Copy of the legacy assets
```

The result is an `out/` folder containing only static files (HTML, CSS, JS, images).

### Next.js configuration

```ts
// next.config.ts
const nextConfig: NextConfig = {
    output: process.env.NODE_ENV === "production" ? "export" : undefined,
    trailingSlash: true,
    images: { unoptimized: true },
};
```

| Option          | Value                   | Role                                                   |
| --------------- | ----------------------- | ------------------------------------------------------ |
| `output`        | `"export"` in prod      | Generates a static site (no server required)           |
| `trailingSlash` | `true`                  | URLs with a trailing `/` (required for GitHub Pages)   |
| `images`        | `{ unoptimized: true }` | No server-side optimization (incompatible with export) |

> In development, `output` is `undefined` to keep hot reload and Next.js's dev features.

## The components {#components}

### Organization

```
src/components/
├── detail/                # Content rendering (Markdown, layout, navigation)
│   ├── content.tsx        # Displays the Markdown with ReactMarkdown
│   ├── layout.tsx         # Layout of the detail pages (header + nav + content)
│   ├── mdx.tsx            # Custom components for the Markdown
│   └── nav.tsx            # Sidebar with table of contents
├── dialogs/               # Modals and popups
│   ├── contact.tsx        # Contact form
│   └── random.tsx         # Random documentation
├── layout/                # Global layout
│   ├── nav.tsx            # Main navigation bar
│   ├── footer.tsx         # Footer
│   └── toggle.tsx         # Light/dark theme toggle
├── sections/              # Home page sections
│   ├── hero.tsx           # Main banner
│   ├── projects.tsx       # Project grid
│   └── ...
├── ui/                    # Primitive components (Radix UI + custom)
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   └── ...
└── utils/                 # Visual utilities
    ├── command.tsx        # Command palette
    └── cursor.tsx         # Custom cursor
```

### Conventions

- **One component per file**: Each file exports a single main component
- **Naming**: PascalCase for components (`Nav`, `Footer`), camelCase for functions
- **Client vs Server**: Interactive components have `"use client"` on the first line
- **Typed props**: Each component has a TypeScript interface for its props
- **Inline Tailwind**: Styles go directly in the `className`, with no separate CSS files

### Adding a component

1. Create the file in the right subfolder of `src/components/`
2. Type the props with a TypeScript interface
3. Export the component as a named function
4. Import it in the page or the parent component with the `@/` alias:

```tsx
import { MyComponent } from "@/components/sections/my-component";
```

> The `@/` alias points to `src/` and is configured in `tsconfig.json`.

## Adding a documentation page {#newdoc}

The documentation system is designed to be easy to extend. All it takes is creating a Markdown file.

### Step 1: Create the file

Create a `.md` file in `docs/<category>/`:

```
docs/
└── my-category/
    └── my-guide.md
```

### Step 2: Write the frontmatter

Each doc starts with a block of YAML metadata:

```md
---
title: Guide title
description: Short description that appears in the list.
category: my-category
slug: my-guide
order: 1
---
```

| Field         | Required | Role                                                   |
| ------------- | -------- | ------------------------------------------------------ |
| `title`       | Yes      | Title displayed in the list and at the top of the page |
| `description` | Yes      | Short description displayed in the listing cards       |
| `category`    | Yes      | Category of the doc (must match the folder)            |
| `slug`        | Yes      | URL identifier (can contain `/` for subcategories)     |
| `order`       | No       | Display order in the list (default: 999)               |

### Step 3: Write the content

Use standard Markdown with [GFM](/en/help/markdown/github) support. See the [Markdown guide](/en/help/markdown/guide) for the full syntax:

```md
## My section {#my-section}

Text with **bold**, _italic_ and `inline code`.

### Subsection

| Column 1 | Column 2 |
| -------- | -------- |
| Value    | Value    |

> A quote in a blockquote.
```

The `{#id}` syntax after a `##` heading creates an identifier for sidebar navigation. Without this syntax, the heading doesn't appear in the table of contents.

### Step 4: Generate and check

```bash
npm run generate
npm run dev
```

The script automatically detects the new file, adds it to `docs-index.json`, and the page is available at `/help/<category>/<slug>`. To understand how this Markdown is turned into an interface, see the [React Markdown](/en/help/frameworks/react) guide.

## Slugs and subcategories {#slugs}

### Simple slug

A simple slug corresponds to a direct doc in a category:

```
docs/git/commit.md        → slug: "commit"     → /help/git/commit
docs/github/pages.md      → slug: "pages"      → /help/github/pages
```

### Slug with a subcategory

A slug containing `/` creates a subcategory. The file must be in a matching subfolder:

```
docs/github/configuration/namecheap.md
    → slug: "configuration/namecheap"
    → /help/github/configuration/namecheap
```

The `/help/github` listing page automatically shows "configuration" as a clickable subcategory.

### Adding a new category

1. Create a folder in `docs/`:

```bash
mkdir docs/my-category
```

2. Add at least one `.md` file with the appropriate frontmatter
3. Run `npm run generate`

The category automatically appears on the `/help` page with a guide counter.

## Tailwind CSS 4 {#tailwind}

### Configuration

Tailwind CSS 4 takes a different approach from the previous versions. There is no more `tailwind.config.ts` file. Configuration is done through **PostCSS** and the main CSS file.

```js
// postcss.config.mjs
const config = {
    plugins: {
        "@tailwindcss/postcss": {},
    },
};
export default config;
```

The utility classes are used directly in the components:

```tsx
<div className="flex items-center gap-3 rounded-lg border bg-card p-6">
    <span className="text-sm font-medium">My content</span>
</div>
```

### Additional libraries

| Library                    | Role                                           |
| -------------------------- | ---------------------------------------------- |
| `tailwind-merge`           | Merges Tailwind classes without conflicts      |
| `class-variance-authority` | Manages component variants (size, style, etc.) |
| `clsx`                     | Concatenates classes conditionally             |
| `tw-animate-css`           | Ready-to-use CSS animations                    |

### The `cn()` utility

The `cn()` function combines `clsx` and `tailwind-merge` to handle dynamic classes:

```tsx
import { cn } from "@/lib/utils";

<div className={cn("bg-card p-4", isActive && "bg-primary text-white")} />;
```

### Light/dark theme

The theme is handled by `next-themes`. The Tailwind classes use the theme's CSS variables:

- `bg-background` / `bg-card` / `bg-muted`: Background colors
- `text-foreground` / `text-muted-foreground`: Text colors
- `border-border`: Borders
- `text-primary`: Accent color

## Static export {#export}

### How it works

In production, Next.js generates an `out/` folder containing:

```
out/
├── index.html                   # Home page
├── help/
│   ├── index.html               # /help
│   ├── git/
│   │   ├── index.html           # /help/git
│   │   └── commit/
│   │       └── index.html       # /help/git/commit
│   └── ...
├── _next/
│   ├── static/                  # Bundled CSS and JS
│   └── ...
└── images/                      # Static assets
```

Each route becomes a folder with an `index.html` (thanks to `trailingSlash: true`). The site can be hosted on any static server.

### Limitations

The following features are **not available** in export mode:

- **API Routes** (`/api/*`): No backend server
- **SSR / ISR**: No dynamic server-side rendering
- **Middleware**: No server-side logic
- **Image Optimization**: Requires a server (`unoptimized: true` is mandatory)

### Deployment

The `out/` folder can be deployed to:

- **GitHub Pages**: With a [GitHub Actions workflow](/en/help/github/workflows/next)
- **Netlify** / **Vercel**: Automatic configuration
- **Any HTTP server**: Apache, Nginx, `npx serve out/`

## Summary {#summary}

| Aspect             | Detail                              |
| ------------------ | ----------------------------------- |
| **Framework**      | Next.js 16 (App Router)             |
| **Language**       | TypeScript 5                        |
| **Styles**         | Tailwind CSS 4                      |
| **Content**        | Markdown → JSON (build-time)        |
| **Routing**        | File-system based (`src/app/`)      |
| **Export**         | Static (`out/`)                     |
| **Hosting**        | GitHub Pages                        |
| **Adding content** | Create a `.md` + `npm run generate` |
