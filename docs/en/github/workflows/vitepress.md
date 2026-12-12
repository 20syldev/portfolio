---
title: Deploy a VitePress site
description: GitHub Actions workflow to automatically build and deploy a VitePress site to GitHub Pages.
---

## Introduction {#intro}

**VitePress** is a static site generator built on **Vue.js** and **Vite**. It is designed to create fast documentation sites from Markdown files.

This guide provides a ready-to-use GitHub Actions workflow to automatically deploy a VitePress site to **GitHub Pages** on every push. For a Next.js deployment, see the [Next.js workflow](/en/help/github/workflows/next).

### Why VitePress?

- **Fast**: Based on Vite, the build is almost instant
- **Native Markdown**: Write in Markdown, VitePress generates the HTML
- **Built-in Vue.js**: Use Vue components directly in Markdown
- **Default theme**: Navigation, sidebar and search included
- **Optimized SEO**: Static generation with metadata

## Prerequisites {#prerequisites}

- A VitePress project that works locally (`npm run build` passes without errors)
- A GitHub repository with [GitHub Pages](/en/help/github/pages) enabled (source: **GitHub Actions**)
- Node.js and npm set up in the project

### Typical VitePress project structure

```
my-project/
├── src/
│   ├── .vitepress/
│   │   ├── config.ts        # VitePress configuration
│   │   └── dist/            # Build output (generated)
│   ├── guide/
│   │   └── getting-started.md
│   └── index.md             # Home page
├── package.json
└── .github/
    └── workflows/
        └── deploy.yml       # The workflow below
```

## The workflow {#workflow}

Create the `.github/workflows/deploy.yml` file in your repository:

```yml
name: Deploy Vue.js website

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
              with:
                  fetch-depth: 0

            - name: Setup Node
              uses: actions/setup-node@v7
              with:
                  node-version: 24
                  cache: npm

            - name: Setup Pages
              uses: actions/configure-pages@v6

            - name: Install dependencies
              run: npm ci

            - name: Build with VitePress
              run: npm run build

            - name: Upload artifact
              uses: actions/upload-pages-artifact@v5
              with:
                  path: src/.vitepress/dist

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

### Triggers

```yml
on:
    push:
        branches: ["master"]
    workflow_dispatch:
```

- **push**: The workflow runs automatically on every push to the `master` branch
- **workflow_dispatch**: Lets you run the workflow manually from the **Actions** tab on GitHub

> **Changing the branch**: Replace `"master"` with `"main"` or any other branch name depending on your setup.

### Permissions

```yml
permissions:
    contents: read
    pages: write
    id-token: write
```

| Permission | Role                                 |
| ---------- | ------------------------------------ |
| `contents` | Read the repository's source code    |
| `pages`    | Write and publish to GitHub Pages    |
| `id-token` | Secure authentication for deployment |

### Concurrency

```yml
concurrency:
    group: "pages"
    cancel-in-progress: false
```

Prevents several simultaneous deployments. With `cancel-in-progress: false`, a deployment in progress is **not canceled** by a new push — the new one waits for the old one to finish.

### Build job

The build steps:

| Step            | Action                             | Detail                                                                   |
| --------------- | ---------------------------------- | ------------------------------------------------------------------------ |
| **Checkout**    | `actions/checkout@v7`              | Clones the repository with `fetch-depth: 0` (full history for the dates) |
| **Setup Node**  | `actions/setup-node@v7`            | Installs Node.js 24 with npm cache                                       |
| **Setup Pages** | `actions/configure-pages@v6`       | Configures the GitHub Pages environment                                  |
| **Install**     | `npm ci`                           | Installs dependencies (faster and more reliable than `npm install`)      |
| **Build**       | `npm run build`                    | Builds the VitePress site                                                |
| **Upload**      | `actions/upload-pages-artifact@v5` | Sends the `src/.vitepress/dist` folder as an artifact                    |

> **`fetch-depth: 0`**: VitePress uses git commit dates to display "Last updated" on each page. Without the full history, these dates would be wrong.

### Deploy job

```yml
deploy:
    environment:
        name: github-pages
        url: ${{ steps.deployment.outputs.page_url }}
    needs: build
```

- **needs: build**: Waits for the build to finish successfully
- **environment**: Associates the deployment with the `github-pages` environment in GitHub (visible in Settings > Environments)

## Customization {#custom}

### Changing the branch

```yml
on:
    push:
        branches: ["main"] # Instead of "master"
```

### Changing the build path

If your VitePress configuration generates the site in a different folder:

```yml
- name: Upload artifact
  uses: actions/upload-pages-artifact@v5
  with:
      path: docs/.vitepress/dist # Adjust to your structure
```

The path depends on your `package.json`. If your `build` script is `vitepress build docs`, the output will be in `docs/.vitepress/dist`.

### Changing the Node.js version

```yml
- name: Setup Node
  uses: actions/setup-node@v7
  with:
      node-version: 22 # Or 20, depending on your needs
      cache: npm
```

### Adding environment variables

If your build needs environment variables:

```yml
- name: Build with VitePress
  run: npm run build
  env:
      VITE_API_URL: ${{ secrets.API_URL }}
```

## Summary {#summary}

| Item           | Value                     |
| -------------- | ------------------------- |
| **Framework**  | VitePress (Vue.js + Vite) |
| **Trigger**    | Push to `master` + manual |
| **Node.js**    | 24                        |
| **Build**      | `npm run build`           |
| **Output**     | `src/.vitepress/dist`     |
| **Deployment** | GitHub Pages              |
| **Checkout**   | Full history              |
