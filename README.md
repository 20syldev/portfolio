<h1 align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg" />
        <img src="assets/logo-light.svg" alt="sylvain.sh" width="420" />
    </picture>
</h1>

<p align="center"><em>The source of my personal website, in French and in English</em></p>

The code of [sylvain.sh](https://sylvain.sh): my projects, my career, a help center of 103 guides and my tech watch, in one static site built with Next.js. It is a portfolio first, and a playground for animations, physics and a few secrets next to it.

## What is inside

- **Three tabs** on the home page (Accueil, Projets, Parcours), moved between with the wheel, the arrow keys, a trackpad swipe or, away from the home tab, a finger, and a floating glass bar on every page.
- **A command palette** (`Ctrl + K`) that reaches every page, project and guide, and changes the theme, the font or the language.
- **A help center** of guides on Git, SSH, GPG, pfSense, hardening, cryptography and more, written in markdown and searchable from the palette.
- **A tech watch**, a CV that is also exported as a PDF at every deployment, a statistics page fed by [my API](https://api.sylvain.sh), certifications, badges and labs.
- **Settings that stay**: light, dark or automatic theme, nine fonts (Lexend among them), a font size from 80 % to 180 %, and a mode without animations that also follows `prefers-reduced-motion`.
- **A few secrets**, and three modes behind keyboard shortcuts (`Alt + /` lists them).

## French and English

French lives at the root, English under `/en`. Every page has its twin, every markdown content has its English file, and the language link of the footer or the palette leads to the twin of the page you are on. A browser that asks for English and not for French is sent once to `/en`, with a message to go back; robots are never redirected. Each page declares its canonical address and its twin in the sitemap and in `hreflang`.

## Content

Everything the site shows is a file in the repository, and `npm run generate` turns it into the data the pages read:

| Folder      | Holds                                                                |
| ----------- | -------------------------------------------------------------------- |
| `projects/` | One markdown page per project, with its English twin in `en/`        |
| `docs/`     | The guides, one folder per category, with the English twins in `en/` |
| `veille/`   | The tech watch articles, with their English twins in `en/`           |
| `public/`   | Images, icons, videos and the CV                                     |

The generation fails when a twin drifts from its French page: same sections and anchors, same code blocks, same tables, same images and same links.

## Develop

Node 24 or later.

```bash
npm install
npm run dev        # http://127.0.0.1:2146
```

| Command            | Does                                                        |
| ------------------ | ----------------------------------------------------------- |
| `npm run dev`      | Generate the data and start the development server          |
| `npm run build`    | Generate, build the static export in `out/`, inline the CSS |
| `npm run start`    | Serve `out/` on port 2147                                   |
| `npm run generate` | Generate the data, the sitemap, the icons and the favicons  |
| `npm run cv`       | Export the CV as a PDF                                      |
| `npm run check`    | Check the types                                             |
| `npm run lint`     | Lint with ESLint                                            |
| `npm run format`   | Format with Prettier and fix with ESLint                    |

To reach the development server from another machine, replace `127.0.0.1` by `0.0.0.0` in the `dev` script of [`package.json`](package.json).

## Layout

| Folder            | Holds                                                         |
| ----------------- | ------------------------------------------------------------- |
| `src/app/`        | The pages: `(fr)` at the root and `en` under `/en`            |
| `src/components/` | The sections, dialogs, layout and UI primitives               |
| `src/i18n/`       | The messages, the route table and the language choice         |
| `src/messages/`   | The interface texts, `fr/` and `en/`                          |
| `src/data/`       | The data tables, and the JSON that `generate` writes          |
| `scripts/`        | The generation, the CV, the icons and the IndexNow submission |

## Shortcuts

| Address                                  | Opens                               |
| ---------------------------------------- | ----------------------------------- |
| [`/contact`](https://sylvain.sh/contact) | The contact window                  |
| [`/cv`](https://sylvain.sh/cv)           | The CV, with its PDF export         |
| [`/tech`](https://sylvain.sh/tech)       | Every technology                    |
| `/{project}`                             | The demo of a project, or its guide |
| `/card/{project}`                        | The card of a project               |
| `/projet/{project}`                      | The full page of a project          |
