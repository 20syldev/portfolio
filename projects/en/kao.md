---
description: "Manga avatar editor in the browser, with lossless high-definition export."
longDescription: "Manga avatar editor built with Next.js 16 and TypeScript, whose editing engine, a Flash movie, runs in the browser thanks to Ruffle. The avatar is redrawn from its vectors and exported from 360 to 4320 px, without ever being scaled up, and nothing leaves the browser."
---

## About {#about}

Kao is a manga avatar editor available at [kao.sylvain.sh](https://kao.sylvain.sh).
You compose a face from about 1,800 parts (eyes, hairstyles, clothes...), then export it in high definition.
The editor is a Flash movie, played in the browser by [Ruffle](https://ruffle.rs). The site is entirely static: no account, no application server, and nothing leaves the browser.

## Features {#features}

- **Full editor** — about 1,800 face parts grouped into menus, with the editor's menus in English or French, depending on the language of the site
- **High-definition export** — from 360 to 4320 px (six scales), as a transparent PNG, a PNG on a white background, a JPEG or a WebP
- **Lossless rendering** — the avatar is redrawn from the vector drawings at the chosen size: never scaled up, never blurry
- **`.kao` avatar code** — each export provides a code, to download, copy or paste, to reopen and touch up the same avatar later
- **My avatars** — exported avatars are kept in the browser's `localStorage` (60 at most), with undoable deletion and backup or restore in JSON format
- **Full screen** — the editor can take up the whole screen
- **Settings memory** — the export size and format are remembered from one visit to the next
- **Light and dark theme** — a manga-style interface, with offset "comics" drop shadows that change color depending on the theme

![Kao's editor on the French version of the site: the eyes grid, the avatar in progress in the preview and the Mes avatars list (My avatars in English), here with two demo avatars](/images/projects/kao/editor)

## A Flash engine in the browser {#engine}

The editor itself is a Flash movie, `engine.swf`, written in ActionScript 2 and played by a version of Ruffle hosted with the site.
A loader, `MAIN.swf`, compiled from `flash/MainTimeline.as` with ffdec, links the engine to the page, and the face parts are served from `public/library/`.
The engine has no source folder: the binary is the source, and it is edited in place with ffdec using the `scripts/engine.sh` script.

## Lossless export {#export}

When you click **SAVE** in the editor, the engine calls the loader through a `LocalConnection`.
The loader asks the page for the chosen scale, redraws the vector avatar at that size with its transparency, then sends the page back the pixels compressed with zlib.
As `BitmapData.encode()` is only a stub in Ruffle, it is the page that decodes these pixels (`DecompressionStream`) and encodes the image itself in the desired format.

![The result of an export as a transparent PNG at 1440 px for a demo avatar, with the .kao code to download or copy to pick the avatar back up later](/images/projects/kao/export)

## Usage {#usage}

Online, just open [kao.sylvain.sh](https://kao.sylvain.sh), create your avatar then confirm with SAVE.
The published releases also ship a `kao-X.Y.Z.zip` archive to use it offline on Linux:

```sh
./start.sh            # opens Kao in a standalone browser window
./start.sh --install  # also adds Kao to the applications menu
```

The script needs Python 3 and a Chromium-based browser (Chrome, Chromium or Brave). It serves the editor locally on port 7712.

## Quality and deployment {#quality}

The repository is covered by Playwright end-to-end tests that drive the real editor: creating an avatar, exporting as a 1440 px PNG, reopening a `.kao` file and exporting as a JPEG, saving and restoring the history.
The `npm run check:assets` script verifies offline that every part referenced by the menus actually exists.
Every push to `master` triggers the CI, which notably checks that `MAIN.swf` matches its source, then, if it passes, deploys the static site to GitHub Pages.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19** and **strict TypeScript**, Kao uses **Tailwind CSS v4**, **shadcn/ui** (new-york, Radix primitives), next-intl (English at `/`, French at `/fr/`), next-themes, sonner and lucide-react.
The code written for Kao is released under the **BSD 3-Clause** license; Ruffle, the editor's engine and the face parts keep their own terms.
