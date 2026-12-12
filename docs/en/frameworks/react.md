---
title: React Markdown
description: Turn Markdown into React components with react-markdown, covering custom components, plugins, syntax highlighting and Next.js integration.
---

## Introduction {#intro}

**React Markdown** is a library that turns Markdown into React components. It is ideal when the Markdown content is part of an existing React or Next.js application, such as a portfolio, a built-in blog, a help section or project pages.

### Installation

```bash
npm install react-markdown remark-gfm
```

| Package          | Role                                                                    |
| ---------------- | ----------------------------------------------------------------------- |
| `react-markdown` | Converts Markdown into React elements                                   |
| `remark-gfm`     | Adds [GFM](/en/help/markdown/github) support (tables, task lists, etc.) |

## Basic usage {#usage}

```tsx
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MyContent({ content }: { content: string }) {
    return <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>;
}
```

That's it. The Markdown is automatically converted into semantic HTML: `##` becomes `<h2>`, `**text**` becomes `<strong>`, and so on.

## Custom components {#components}

The real power of React Markdown lies in **replacing HTML elements** with your own React components. Every Markdown element can be replaced:

```tsx
import type { Components } from "react-markdown";

const components: Components = {
    h2: ({ children }) => (
        <h2 className="text-2xl font-semibold mt-10 mb-4 border-t pt-6">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="text-lg font-semibold mt-6 mb-2">{children}</h3>,
    p: ({ children }) => <p className="text-muted-foreground leading-7 mb-4">{children}</p>,
    ul: ({ children }) => (
        <ul className="list-disc list-inside space-y-1 mb-4 text-muted-foreground">{children}</ul>
    ),
    ol: ({ children }) => (
        <ol className="list-decimal list-inside space-y-1 mb-4 text-muted-foreground">
            {children}
        </ol>
    ),
    table: ({ children }) => (
        <div className="overflow-x-auto rounded-lg border mb-6">
            <table className="w-full text-sm">{children}</table>
        </div>
    ),
    th: ({ children }) => <th className="px-4 py-2 text-left font-medium bg-muted">{children}</th>,
    td: ({ children }) => <td className="px-4 py-2 border-t">{children}</td>,
    blockquote: ({ children }) => (
        <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground my-4">
            {children}
        </blockquote>
    ),
    hr: () => <hr className="my-8 border-border" />,
    a: ({ children, href }) => (
        <a
            href={href}
            target={href?.startsWith("http") ? "_blank" : undefined}
            rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-primary underline hover:text-primary/80"
        >
            {children}
        </a>
    ),
    img: ({ src, alt }) => (
        <figure className="my-6">
            <img src={src} alt={alt} className="rounded-lg border w-full" />
            {alt && (
                <figcaption className="text-center text-xs mt-2 text-muted-foreground">
                    {alt}
                </figcaption>
            )}
        </figure>
    ),
    code: ({ children, className }) => {
        const isInline = !className;
        if (isInline) {
            return (
                <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
            );
        }
        return <code className={className}>{children}</code>;
    },
    pre: ({ children }) => (
        <pre className="bg-muted rounded-lg p-4 overflow-x-auto mb-4 text-sm font-mono">
            {children}
        </pre>
    ),
};

<ReactMarkdown components={components} remarkPlugins={[remarkGfm]}>
    {content}
</ReactMarkdown>;
```

## TypeScript types {#typescript}

React Markdown exports its types so you can type components correctly:

```tsx
import type { Components, ExtraProps } from "react-markdown";
import type { ReactNode } from "react";

// Full type for a heading component
type HeadingProps = React.ComponentPropsWithoutRef<"h2"> & ExtraProps;

const components: Components = {
    h2: ({ children, node, ...props }: HeadingProps) => <h2 {...props}>{children}</h2>,
    // The code type exposes `inline` to tell inline code from a block
    code: ({ children, className, node, ...props }) => {
        const isBlock = Boolean(className);
        return isBlock ? (
            <code className={className} {...props}>
                {children}
            </code>
        ) : (
            <code className="bg-muted px-1.5 py-0.5 rounded text-sm" {...props}>
                {children}
            </code>
        );
    },
};
```

## Headings with a custom ID {#headings}

To generate a table of contents with anchors, use a custom syntax in the Markdown:

```md
## My section {#my-section}
```

And a parser in the component that extracts the ID:

```tsx
import type { ReactNode } from "react";

function parseHeadingId(children: ReactNode): { id: string | null; text: ReactNode } {
    if (typeof children === "string") {
        const match = children.match(/^(.+?)\s*\{#([a-z0-9-]+)\}\s*$/i);
        if (match) {
            return { id: match[2], text: match[1].trim() };
        }
    }
    return { id: null, text: children };
}

// Usage in the h2 component
h2: ({ children }) => {
    const { id, text } = parseHeadingId(children);
    return <h2 id={id ?? undefined}>{text}</h2>;
},
```

This then lets you navigate to `#my-section` in the URL and automatically generate a navigation sidebar.

## Syntax highlighting {#highlighting}

To colorize code blocks, use `rehype-highlight`:

```bash
npm install rehype-highlight highlight.js
```

```tsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css"; // or another theme

export function MyContent({ content }: { content: string }) {
    return (
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {content}
        </ReactMarkdown>
    );
}
```

The Markdown code block must specify the language:

````md
```tsx
const hello = "world";
```
````

`rehype-highlight` detects the CSS class generated by react-markdown (`language-tsx`) and applies syntax highlighting.

## Math formulas {#math}

To display LaTeX formulas, use `remark-math` + `rehype-katex`:

```bash
npm install remark-math rehype-katex katex
```

```tsx
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

export function MyContent({ content }: { content: string }) {
    return (
        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
            {content}
        </ReactMarkdown>
    );
}
```

In the Markdown:

```md
Inline: $E = mc^2$

Block:

$$
\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}
$$
```

## The remark/rehype ecosystem {#plugins}

React Markdown is built on a plugin pipeline:

| Plugin             | Type   | Role                                         |
| ------------------ | ------ | -------------------------------------------- |
| `remark-gfm`       | Remark | Tables, task lists, autolinks, strikethrough |
| `remark-math`      | Remark | Support for LaTeX math formulas              |
| `remark-breaks`    | Remark | Turns line breaks into `<br>`                |
| `rehype-highlight` | Rehype | Syntax highlighting for code blocks          |
| `rehype-katex`     | Rehype | Rendering of math formulas                   |
| `rehype-slug`      | Rehype | Adds automatic IDs to headings               |
| `rehype-raw`       | Rehype | Allows raw HTML in the Markdown              |

**remark** plugins transform the Markdown (Markdown AST), while **rehype** plugins transform the generated HTML (HTML AST).

## Next.js integration {#nextjs}

### Client component

React Markdown is an interactive component, so it must run in the browser. Add `"use client"`:

```tsx
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function HelpDoc({ content }: { content: string }) {
    return (
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {content}
        </ReactMarkdown>
    );
}
```

### Loading from JSON (SSG)

In a Next.js project with static export, the Markdown is compiled to JSON at build time and injected on the server side:

```tsx
// app/help/[category]/[...slug]/page.tsx (Server Component)
import { getDoc } from "@/data/docs";
import { HelpDoc } from "@/components/detail/content";

export default function Page({ params }: { params: { slug: string[] } }) {
    const doc = getDoc(params.slug.join("/"));
    return <HelpDoc content={doc.content} />;
}
```

The Markdown content is a plain `string` passed as a prop, with no file reading on the client side.

## Advantages and limitations {#advantages}

### Advantages

- **Native integration**: Works directly in a React/Next.js app with no separate build
- **Custom components**: Every element can be replaced by a styled React component
- **Extensible plugins**: Large ecosystem of remark/rehype plugins
- **Full typing**: TypeScript types included in the package
- **Lightweight**: Just a library, no extra framework

### Limitations

- **No built-in navigation**: The sidebar and anchors have to be implemented manually
- **No search**: Full-text search has to be added (e.g. Fuse.js, Algolia)
- **Client-side rendering**: The component must be `"use client"` in the Next.js App Router
- **No containers**: No equivalent to VitePress's `:::info` without a custom plugin
