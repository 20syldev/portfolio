---
title: VitePress
description: Build a static documentation site with VitePress, covering configuration, Markdown extensions, theming and GitHub Pages deployment.
---

## Introduction {#intro}

**VitePress** is a static site generator built on **Vue.js** and **Vite**. It turns Markdown files into a complete documentation site with navigation, search and a theme, with no manual setup.

It is designed for technical documentation: guides, API references, wikis. To embed Markdown in an existing React app, prefer [React Markdown](/en/help/frameworks/react).

## Installation {#installation}

```bash
npm init vitepress
```

The interactive wizard creates the project structure automatically. It asks for the site name, the language and the location of the sources.

### Typical structure

```
docs-project/
├── src/
│   ├── .vitepress/
│   │   ├── config.ts       # Site configuration
│   │   └── theme/          # Theme customization
│   │       ├── index.ts
│   │       └── custom.css
│   ├── guide/
│   │   ├── getting-started.md
│   │   └── installation.md
│   ├── api/
│   │   └── reference.md
│   └── index.md            # Home page
└── package.json
```

### Commands

| Command                | Action                             |
| ---------------------- | ---------------------------------- |
| `npm run docs:dev`     | Development server with hot reload |
| `npm run docs:build`   | Static build in `.vitepress/dist/` |
| `npm run docs:preview` | Preview the build locally          |

## Configuration {#configuration}

```ts
// src/.vitepress/config.ts
import { defineConfig } from "vitepress";

export default defineConfig({
    title: "My Documentation",
    description: "Project description",
    srcDir: "src",
    lang: "en-US",
    themeConfig: {
        nav: [
            { text: "Guide", link: "/guide/getting-started" },
            { text: "API", link: "/api/reference" },
        ],
        sidebar: [
            {
                text: "Guide",
                items: [
                    { text: "Getting started", link: "/guide/getting-started" },
                    { text: "Installation", link: "/guide/installation" },
                ],
            },
        ],
        search: { provider: "local" },
        footer: {
            message: "Released under the MIT license",
            copyright: "© 2025 My Project",
        },
        socialLinks: [{ icon: "github", link: "https://github.com/user/project" }],
        editLink: {
            pattern: "https://github.com/user/project/edit/main/src/:path",
            text: "Edit this page",
        },
    },
});
```

## Built-in features {#features}

| Feature               | Description                                    |
| --------------------- | ---------------------------------------------- |
| **Auto navigation**   | Configurable sidebar and navbar                |
| **Local search**      | Built-in full-text search (no server)          |
| **Default theme**     | Professional design with light/dark mode       |
| **Vue components**    | Use Vue components in the Markdown             |
| **Custom containers** | `:::info`, `:::warning`, `:::danger` for notes |
| **Frontmatter**       | YAML metadata at the top of each page          |
| **Table of contents** | Generated automatically from the headings      |
| **Multi-language**    | Built-in i18n support                          |
| **Edit Link**         | "Edit this page" link to the GitHub repository |

## Markdown extensions {#extensions}

VitePress extends standard Markdown with many additional features.

### Custom containers

```md
:::info
This is an information note.
:::

:::warning
Pay attention to this important point.
:::

:::danger
Never do this in production!
:::

:::details Click to see
Content hidden by default, revealed on click.
:::

:::tip Custom title
You can customize the container's title.
:::
```

### Code groups

Display several implementations side by side with tabs:

````md
:::code-group

```bash [npm]
npm install react-markdown
```

```bash [pnpm]
pnpm add react-markdown
```

```bash [yarn]
yarn add react-markdown
```

:::
````

### Line highlighting

Highlight specific lines in a code block:

````md
```ts{1,3-5}
const a = 1;   // line 1 highlighted
const b = 2;
const c = 3;   // lines 3-5 highlighted
const d = 4;
const e = 5;
```
````

Available syntaxes:

- `{3}`: a single line
- `{3-5}`: a range of lines
- `{1,3-5}`: a combination

### Line numbers

````md
```ts:line-numbers
const hello = "world";
const foo = "bar";
```
````

````
### Badges

```md
## My feature <Badge type="info" text="new" />

## Deprecated function <Badge type="warning" text="deprecated" />

## Removed feature <Badge type="danger" text="removed" />
```

### Importing external code

Directly import the contents of a source file:

```md
<<< @/src/components/example.ts

<<< @/src/components/example.ts{ts} (with syntax)

<<< @/src/components/example.ts#region (marked region)
```

## Frontmatter per page {#frontmatter}

Each page can define its own metadata in YAML:

```md
---
title: My Guide
description: Description of this specific page
layout: home
outline: deep
sidebar: false
---
```

| Field         | Role                                                      |
| ------------- | --------------------------------------------------------- |
| `title`       | Page title (overrides config)                             |
| `description` | Description for search engines                            |
| `layout`      | `doc` (default), `home` (home page), `page` (blank)       |
| `outline`     | `false` (hide ToC), `deep` (all levels), `[2,3]`          |
| `sidebar`     | `false` to hide the sidebar on this page                  |
| `editLink`    | `false` to hide the edit link                             |

### Home page

The `home` layout accepts a special structure:

```md
---
layout: home

hero:
  name: My Project
  text: Awesome documentation
  tagline: Simple, fast, accessible
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: GitHub
      link: https://github.com/user/project

features:
  - title: Fast
    details: Built on Vite for an ultra-fast build.
  - title: Extensible
    details: Vue and Markdown plugins galore.
---
```

## Vue components in Markdown {#vue}

VitePress lets you use Vue components directly in Markdown files:

```vue
<!-- src/.vitepress/theme/components/MonComposant.vue -->
<template>
    <div class="mon-composant">
        <slot />
    </div>
</template>
```

```ts
// src/.vitepress/theme/index.ts
import DefaultTheme from "vitepress/theme";
import MonComposant from "./components/MonComposant.vue";
import type { Theme } from "vitepress";

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component("MonComposant", MonComposant);
    },
} satisfies Theme;
```

```md
<!-- Usage in any .md file -->
<MonComposant>
Content passed as a slot
</MonComposant>
```

## Custom theme {#theme}

### CSS variables

VitePress exposes CSS variables to customize colors:

```css
/* src/.vitepress/theme/custom.css */
:root {
    --vp-c-brand-1: #646cff;
    --vp-c-brand-2: #747bff;
    --vp-c-brand-soft: rgba(100, 108, 255, 0.14);
}

/* Customize the sidebar */
.VPSidebar {
    background-color: var(--vp-c-bg-alt);
}

/* Customize the containers */
.custom-block.info {
    border-color: var(--vp-c-brand-1);
}
```

```ts
// src/.vitepress/theme/index.ts
import DefaultTheme from "vitepress/theme";
import "./custom.css";

export default DefaultTheme;
```

## GitHub Pages deployment {#deployment}

Create a GitHub Actions workflow to deploy automatically:

```yaml
# .github/workflows/docs.yml
name: Deploy VitePress to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run docs:build
      - uses: actions/upload-pages-artifact@v5
        with:
          path: .vitepress/dist

  deploy:
    needs: build
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/deploy-pages@v5
        id: deployment
```

Enable GitHub Pages in the repository settings: **Settings → Pages → Source → GitHub Actions**.

## Algolia search {#algolia}

For more advanced search, connect Algolia DocSearch:

```ts
// src/.vitepress/config.ts
export default defineConfig({
    themeConfig: {
        search: {
            provider: "algolia",
            options: {
                appId: "YOUR_APP_ID",
                apiKey: "YOUR_PUBLIC_KEY",
                indexName: "YOUR_INDEX",
            },
        },
    },
});
```

Algolia DocSearch is free for open source projects. Local search (`provider: "local"`) works with no configuration for most cases.

## Advantages {#advantages}

- **Ready to use**: A complete site in a few minutes
- **Built-in search**: No external service needed (Algolia optional)
- **Automatic navigation**: Configurable sidebar and breadcrumbs
- **Performance**: Ultra-fast build thanks to Vite
- **Extended Markdown**: Containers, code groups, badges, file imports
- **Vue components**: Enrich the Markdown with interactive components
- **Ideal for docs**: Designed specifically for technical documentation
````
