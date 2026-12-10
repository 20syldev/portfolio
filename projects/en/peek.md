---
description: "Markdown viewer that displays any README like GitHub, GitLab, Obsidian or CommonMark."
longDescription: "Markdown viewer built with Next.js 16, React 19 and TypeScript, which renders a local file, a GitHub link or pasted text the way GitHub, GitLab, Obsidian or CommonMark would. Rendering happens in a Web Worker, entirely in the browser, with an editor that has a synchronized preview."
---

## About {#about}

Peek is a Markdown viewer, available at [peek.sylvain.sh](https://peek.sylvain.sh). It succeeds the old readme project, which fit in one HTML page, one stylesheet and one script.
It displays any README from a local file, a link or pasted text, rendered the way GitHub, GitLab, Obsidian or CommonMark would.
Everything runs in the browser: the content of the document is sent to no server.

![A demo document rendered like on GitHub, with its front matter as a table, its alerts, its task list, its table, its code block, its formula and the side table of contents](/images/projects/peek/rendu)

## Features {#features}

- **Three inputs** — drop a `.md` file anywhere on the page, pick one, or paste a link, a file or text (`Ctrl V`)
- **GitHub links converted** — whole repository, folder, blob, raw view or gist are resolved to the raw file; any other http(s) link is read as is if its server allows it (CORS)
- **Share link** — `?url=github.com/20syldev/peek&flavor=gitlab` keeps the browser history, and relative links and images are resolved against the source, as in the repository
- **Raw view** — the source Markdown is displayed next to the rendering (`R`)
- **Side table of contents** — the current section is highlighted, the width adapts to long headings and each heading carries a `#` anchor
- **Theme and language** — light, dark or system, in French and English, with careful printing and PDF export

## Four Markdown flavors {#flavors}

The flavor is chosen in the document tab and is remembered:

- **GitHub** — GFM (tables, task lists, footnotes), alerts, formulas, Mermaid, emojis and a table for the front matter
- **GitLab** — GFM, `[[_TOC_]]` table of contents, `>>>` quotes, inline diff, formulas, Mermaid and front matter as a code block
- **Obsidian** — callouts with title and folding, `==highlighting==`, wiki links, `![[image]]` embeds, `#tags` and `%%` comments
- **CommonMark** — the standard alone, without extensions

![A demo notebook displayed with the Obsidian flavor: callouts with title and folding, highlighting, wiki links and tags](/images/projects/peek/obsidian)

## Editor {#editor}

The `E` key opens an editor: the source on the left, the live preview on the right, which scroll together following the source line. On a small screen, a button switches between Edit and Preview.
`Ctrl S` saves to the chosen file (File System Access API, in Chromium) or downloads a `.md` copy while keeping its line breaks.
Unsaved changes are kept as a draft in the browser, offered again when the same document is reopened, then deleted once saved to the file.

![Editor mode: the Markdown source on the left, the live preview on the right and the Save button](/images/projects/peek/editeur)

## Security and performance {#security}

The HTML is sanitized according to GitHub's list of allowed elements: no script, no style, no `javascript:` link.
Rendering runs in a **Web Worker** with an 8-second limit, so a heavy or booby-trapped document never freezes the page. A file larger than 5 MB is refused.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19**, **strict TypeScript**, **Tailwind CSS v4** and **shadcn/ui** (new-york, Radix primitives via `radix-ui`).
The Markdown pipeline relies on unified (remark, rehype), KaTeX, highlight.js and Mermaid, with next-intl for English (served at `/`) and French (at `/fr/`), next-themes and lucide-react.
The design is driven only by the tokens in `src/app/appearance/`.

## Keyboard shortcuts {#shortcuts}

- `Ctrl /` — show all the shortcuts (also `Ctrl :` on an AZERTY keyboard)
- `Ctrl O` — open a file
- `Ctrl P` — print
- `/` — enter a link
- `S` — table of contents
- `C` — copy the share link
- `E` — edit, then `Ctrl S` to save
- `D` and `L` — theme and language

Single-key shortcuts can be turned off (WCAG 2.1.4).

![The keyboard shortcuts dialog (Ctrl /), with the switch that turns off single-key shortcuts](/images/projects/peek/raccourcis)
