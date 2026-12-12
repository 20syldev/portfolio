---
title: Markdown modules for presenting content
description: Overview of the tools that turn Markdown into rich interfaces, React Markdown and VitePress.
---

## Introduction {#intro}

Markdown is a simple text format that converts easily to HTML. Instead of writing HTML or JSX directly, you write your content in Markdown and a **module** automatically converts it into components rendered on screen.

### Why this approach?

- **Maintainability**: The content is separate from the code, so you don't need to touch the components to change some text
- **Readability**: Markdown is readable even without rendering, unlike HTML
- **Productivity**: Writing Markdown is much faster than writing JSX
- **Portability**: `.md` files work everywhere (GitHub, VS Code, editors)
- **Collaboration**: Anyone can edit Markdown, even without knowing React

### Two approaches, two tools

| Tool               | Ecosystem | Use case                       | Example        |
| ------------------ | --------- | ------------------------------ | -------------- |
| **React Markdown** | React     | Content built into a React app | This portfolio |
| **VitePress**      | Vue.js    | Dedicated documentation site   | vitepress.dev  |

## Comparison {#comparison}

### When to use which?

| Criterion          | React Markdown               | VitePress                    |
| ------------------ | ---------------------------- | ---------------------------- |
| **Project type**   | Existing React/Next.js app   | Dedicated documentation site |
| **Framework**      | React                        | Vue.js                       |
| **Setup**          | `npm install react-markdown` | `npm init vitepress`         |
| **Customization**  | Custom React components      | Vue theme + config           |
| **Search**         | To be implemented            | Built in                     |
| **Navigation**     | To be implemented            | Auto-generated               |
| **Separate build** | No (built into the app)      | Yes (standalone site)        |
| **Hosting**        | With the app                 | Independent static site      |

### Recommended choice

- **[React Markdown](/en/help/frameworks/react)** if you already have a React/Next.js app and want to integrate Markdown content into it (portfolio, built-in blog, project pages, help section)

- **[VitePress](/en/help/frameworks/vitepress)** if you want to create a dedicated documentation site, separate from your main app (technical documentation, wiki, guides)

## Concrete use cases {#usecase}

- **This portfolio** uses React Markdown to display the docs, projects and watch articles
- **Moxon's former documentation** was built with VitePress for dedicated technical documentation, before being rebuilt with Next.js

### Presenting a project

Use [React Markdown](/en/help/frameworks/react) to display a project page with rich content. The generation script compiles the Markdown into JSON, and a React component displays it with the site's style.

### Creating documentation

Use [VitePress](/en/help/frameworks/vitepress) for a standalone documentation site:

1. Create the project: `npm init vitepress`
2. Write the pages in Markdown in `src/`
3. Configure the sidebar in `config.ts`
4. Deploy with a [GitHub Actions workflow](/en/help/github/workflows/vitepress)

## Summary {#summary}

| Aspect               | React Markdown                    | VitePress                         |
| -------------------- | --------------------------------- | --------------------------------- |
| **Integration**      | In an existing React app          | Standalone site                   |
| **Setup complexity** | Low (1 package)                   | Low (wizard)                      |
| **Customization**    | React components                  | Vue theme + config                |
| **Maintainability**  | Content separate from the code    | Content separate from the code    |
| **Ideal for**        | Portfolio, blog, app with content | Dedicated technical documentation |
