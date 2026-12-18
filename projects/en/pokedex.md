---
description: "A Pokédex with teams, comparison, quiz and boosters, in PHP and Docker then in Next.js."
longDescription: "Pocket Pokédex in two versions: a PHP, MariaDB and Docker app built in three days during a course, then a Next.js web showcase that reuses its look and extends it to all 1,025 Pokémon, with weaknesses, evolutions, comparison, team analysis, quiz and boosters. Mobile first, checked against the WCAG 2.2 level AA rules."
---

## About {#about}

The Pokédex is a project in two versions that share the same look: a **PHP app** and its **web showcase**, online at [dex.sylvain.sh](https://dex.sylvain.sh).

The app started as a course exercise built in three days: JavaScript on Monday, PHP and MariaDB on Tuesday, Docker on Wednesday.
It lists the first 151 Pokémon, with a search, a detail sheet and a team of six saved in a database, and it can then load all 1,025 Pokémon.
The showcase reuses this design and extends it to every generation, with no account and no application server.

## The PHP app {#app}

The app runs locally or in containers, with a single command: `docker compose up -d --build`.

- **List** — search by name or number regardless of accents, filters by type, generation and rarity, sorting by number, name, stats, height or weight, and choices kept in the page address
- **Detail sheet** — stats, types, weaknesses and resistances of each Pokémon
- **Team of six** — for each attack type, the number of members that are weak, resistant or immune, and up to three Pokémon that cover the weaknesses
- **Comparison** — two or three Pokémon side by side, with a verdict and the stats as a chart and a table, at an address that can be shared
- **French and English** — an FR / EN switch keeps the choice in a cookie, and a script checks that no text is missing in either language
- **Optional accounts** — with `POKEDEX_ACCOUNTS=1`, anyone creates an account without an email address and only sees their own teams: passwords hashed with bcrypt, a CSRF token on every form, an `HttpOnly` cookie and a brake after ten failed attempts

The app image is published on Docker Hub and on GHCR, without a database: it works with the `compose.yaml` of the repository.

## The web showcase {#showcase}

The showcase is a static site on GitHub Pages that runs entirely in the browser. Its code lives on the `next` branch of the repository, that of the PHP app on `master`.
The data of the 1,025 Pokémon comes from [PokéAPI](https://pokeapi.co) and is stored in the repository, so nothing is requested from a server.

- **List of 1,025 Pokémon** — search, filters and sorting on a virtualized grid, and a search palette with `Ctrl K`
- **Sheets** — stats, weaknesses, resistances and evolution chains
- **Team** — a team of six with its analysis, suggestions, a share link and an image export
- **Comparison** — two or three Pokémon side by side
- **Quiz** — "Who's that Pokémon?" in four modes, including a daily challenge
- **Boosters and collection** — coins each day to open boosters and fill your collection
- **Tall grass** — a large map to search for coins, 400 a day at most
- **Light, dark or system theme** — set to the system by default

![The My team page with six Pokémon: the lineup, then the verdict, the attack coverage, the average stats and the defense table by type](/images/projects/pokedex/team)

The comparison puts up to three Pokémon side by side, with a verdict, a radar and a table where the best value of each stat is marked, and the Games page brings together the coin balance, the quiz, the tall grass and the boosters.

![The comparison with Charizard, Blastoise and Venusaur: their weaknesses, the verdict, then the radar and the stats table](/images/projects/pokedex/compare)
![The Games page with the coin balance, the Pokémon quiz, the tall grass and the boosters](/images/projects/pokedex/games)

The screenshots come from the real site, without the Pokémon illustrations, which belong to their rights holders.

## Design and accessibility {#design}

The look is called "Dex signé": a red Pokédex shell, cream paper, the Bricolage Grotesque font for titles and Outfit for text, an icon per type, a bookmark-shaped P for a mark and a card that signs the author.
It is adapted from [Ricardo Schiniegoski's Pokédex](https://www.figma.com/community/file/979132880663340794), under the CC BY 4.0 license, and designed **mobile first**, from 320 to 1280 px.

The contrasts are checked by a script for every color pair, in light and dark, against the **WCAG 2.2 level AA** rules.
On a phone, a tab bar sticks to the bottom of the screen, touch targets are at least 44 px and reduced motion is respected.
The fonts are self-hosted, with no request to Google Fonts.

## Tech stack {#tech}

The app is written in **PHP** 8.3 with a **MariaDB** database, served by Apache in **Docker**, and its tests run in the browser (28 out of 28 with Docker).
The showcase is built with **Next.js** as a static export, **React** 19, strict **TypeScript**, **Tailwind CSS** v4 and shadcn/ui, with Vitest tests for the pure logic.

Four GitHub Actions workflows take care of the rest, two per branch:

- **App checks** (`master`) — syntax of every PHP file, complete texts in French and English, build of the Docker image, then a full visit with accounts enabled
- **Docker image** (`master`) — the image is built, queried with a throwaway database, then published on GHCR
- **Showcase checks** (`next`) — types, lint, formatting, tests, contrasts and static build
- **Pages** (`next`) — the showcase is built and deployed on every push to `next`

The code is released under the **MIT** license. The data and images come from PokéAPI, and Pokémon is a trademark of Nintendo, Game Freak and The Pokémon Company: the project is for learning only.
