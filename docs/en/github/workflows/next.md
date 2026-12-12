---
title: Deploy a Next.js site
description: GitHub Actions workflow to automatically build and deploy a statically exported Next.js site to GitHub Pages.
---

## Introduction {#intro}

**Next.js** is a React framework that supports static rendering, server-side rendering (SSR), and static export. The latter mode generates a fully static site that can be deployed to **GitHub Pages** without a server.

This guide provides a GitHub Actions workflow to automatically deploy a Next.js project in **static export** mode to GitHub Pages. For a VitePress deployment, see the [VitePress workflow](/en/help/github/workflows/vitepress).

### Static export vs SSR

| Mode              | Server required | GitHub Pages | Use case                            |
| ----------------- | --------------- | ------------ | ----------------------------------- |
| **Static Export** | No              | Compatible   | Portfolio, docs, blog, landing page |
| **SSR / App**     | Yes             | Incompatible | Dynamic app, API routes, auth       |

> **Important**: GitHub Pages only supports static files. Your Next.js project must be configured in `export` mode to work.

## Prerequisites {#prerequisites}

- A working Next.js project where `npm run build` passes without errors
- `export` mode enabled in `next.config.ts`
- A GitHub repository with [GitHub Pages](/en/help/github/pages) enabled (source: **GitHub Actions**)

### Required Next.js configuration

Your `next.config.ts` file must contain:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export", // Generates a static site in /out
    trailingSlash: true, // Adds a / at the end of URLs
    images: {
        unoptimized: true, // Disables image optimization (no server)
    },
};

export default nextConfig;
```

| Option               | Role                                                                             |
| -------------------- | -------------------------------------------------------------------------------- |
| `output: "export"`   | Enables static export — the build generates an `out/` folder instead of `.next/` |
| `trailingSlash`      | URLs ending with `/` (required for GitHub Pages)                                 |
| `images.unoptimized` | Disables the image optimization API, which requires a server                     |

## The workflow {#workflow}

Create the `.github/workflows/deploy.yml` file in your repository:

```yml
name: Deploy Next.js website

on:
    push:
        branches: ["master"]

    workflow_dispatch:

permissions:
    contents: read
    pages: write
    id-token: write

concurrency:
    group: "pages"
    cancel-in-progress: false

jobs:
    build:
        runs-on: ubuntu-latest
        steps:
            - name: Checkout
              uses: actions/checkout@v7

            - name: Setup Node
              uses: actions/setup-node@v7
              with:
                  node-version: 24
                  cache: npm

            - name: Setup Pages
              uses: actions/configure-pages@v6

            - name: Install dependencies
              run: npm ci

            - name: Build with Next.js
              run: npm run build

            - name: Upload artifact
              uses: actions/upload-pages-artifact@v5
              with:
                  path: out

    deploy:
        environment:
            name: github-pages
            url: ${{ steps.deployment.outputs.page_url }}
        needs: build
        runs-on: ubuntu-latest
        steps:
            - name: Deploy to GitHub Pages
              id: deployment
              uses: actions/deploy-pages@v5
```

## Detailed explanation {#details}

### Differences from the VitePress workflow

If you have read the [VitePress](/en/help/github/workflows/vitepress) guide, here are the key differences:

| Aspect              | VitePress                   | Next.js                   |
| ------------------- | --------------------------- | ------------------------- |
| **Checkout**        | `fetch-depth: 0` (full)     | Default (shallow)         |
| **Build command**   | `npm run build` (VitePress) | `npm run build` (Next.js) |
| **Output**          | `src/.vitepress/dist`       | `out`                     |
| **Required config** | VitePress `config.ts`       | `next.config.ts` export   |

> **Why no `fetch-depth: 0`?** VitePress uses git history for the last-updated dates. Next.js doesn't need this by default, so a shallow clone (faster) is enough.

### The build steps

| Step            | Action                             | Detail                                         |
| --------------- | ---------------------------------- | ---------------------------------------------- |
| **Checkout**    | `actions/checkout@v7`              | Clones the repository (shallow by default)     |
| **Setup Node**  | `actions/setup-node@v7`            | Installs Node.js 24 with npm cache             |
| **Setup Pages** | `actions/configure-pages@v6`       | Configures the GitHub Pages environment        |
| **Install**     | `npm ci`                           | Installs dependencies from `package-lock.json` |
| **Build**       | `npm run build`                    | Compiles the Next.js project to static HTML    |
| **Upload**      | `actions/upload-pages-artifact@v5` | Sends the `out/` folder as an artifact         |

### What does `npm run build` do?

For a Next.js project in export mode, the build:

1. **Compiles TypeScript** → JavaScript
2. **Generates static pages** for all routes (including dynamic routes via `generateStaticParams`)
3. **Optimizes CSS** (Tailwind CSS purges unused classes)
4. **Bundles the JavaScript** with minification and tree-shaking
5. **Copies the assets** (images, fonts, etc.) into `out/`

The result is an `out/` folder containing only HTML, CSS, JS files and assets — ready to be served by any static host.

### Pre-build script

If your project uses a data generation script (like this portfolio), your `package.json` may look like this:

```json
{
    "scripts": {
        "generate": "tsx scripts/generate.ts",
        "build": "npm run generate && next build && cp -r legacy out/"
    }
}
```

The `generate` script compiles the Markdown files into JSON **before** the Next.js build. This lets you have dynamic content (docs, projects, etc.) while staying 100% static.

## Customization {#custom}

### Changing the branch

```yml
on:
    push:
        branches: ["main"] # Instead of "master"
```

### Adding environment variables

```yml
- name: Build with Next.js
  run: npm run build
  env:
      NEXT_PUBLIC_API_URL: ${{ secrets.API_URL }}
      NEXT_PUBLIC_GA_ID: ${{ vars.GA_ID }}
```

> `NEXT_PUBLIC_*` variables are exposed on the client side. The others are only available on the server side (build-time for static export).

### Changing the output path

If you change the output folder in `next.config.ts`:

```ts
const nextConfig: NextConfig = {
    output: "export",
    distDir: "build", // Default: "out" for export
};
```

Adjust the workflow:

```yml
- name: Upload artifact
  uses: actions/upload-pages-artifact@v5
  with:
      path: build
```

### Adding a cache to speed up the build

```yml
- name: Cache Next.js
  uses: actions/cache@v6
  with:
      path: .next/cache
      key: nextjs-${{ hashFiles('package-lock.json') }}
      restore-keys: nextjs-
```

> The `.next/cache` cache speeds up builds by reusing previous results (webpack, optimized images, etc.).

## Static export limitations {#limitations}

Some Next.js features are **not available** in export mode:

| Feature                | Available | Alternative                       |
| ---------------------- | --------- | --------------------------------- |
| API Routes (`/api/*`)  | No        | External service (separate API)   |
| SSR / ISR              | No        | Regenerate and redeploy           |
| Middleware             | No        | Redirects on the host side        |
| Image Optimization     | No        | `unoptimized: true` in the config |
| `generateStaticParams` | Yes       | Works normally                    |
| `dynamicParams`        | Yes       | Useful to restrict valid routes   |
| Client Components      | Yes       | Works normally                    |
| CSS Modules / Tailwind | Yes       | Works normally                    |

## Summary {#summary}

| Item           | Value                              |
| -------------- | ---------------------------------- |
| **Framework**  | Next.js (React)                    |
| **Mode**       | Static Export (`output: "export"`) |
| **Trigger**    | Push to `master` + manual          |
| **Node.js**    | 24                                 |
| **Build**      | `npm run build`                    |
| **Output**     | `out/`                             |
| **Deployment** | GitHub Pages                       |
