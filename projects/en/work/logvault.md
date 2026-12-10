---
description: "Bilingual marketing site for a SaaS log management solution by ZENETYS."
longDescription: "Bilingual (FR/EN) Next.js marketing site for LogVault — a SaaS solution for centralizing, encrypting and archiving logs, aimed at businesses."
---

## About {#about}

LogVault is a SaaS log management solution developed by [ZENETYS](https://www.zenetys.com). This repository contains the solution's marketing site, built on an internal Next.js template (`@zenetys/template`) and deployed at [logvault.io](https://www.logvault.io).

The site presents the two offerings of the range:

- **LogVault SaaS** — ZENETYS cloud hosting, immediate setup
- **LogCenter On-Premise** — deployment on your own infrastructure

The launch of the service is announced in an [article on the ZENETYS blog](https://www.zenetys.com/actu/mise-en-ligne-de-logvault-io/).

![Home page of LogVault.io, presenting the SaaS offering](/images/projects/logvault/home)

## Stack {#stack}

- **Next.js 16** with App Router and static export
- **Tailwind CSS v4**
- **TypeScript**
- **shadcn/ui** (Radix UI)
- **next-intl** — FR/EN internationalization
- **Framer Motion** — animations

## Architecture {#architecture}

The site is built on `@zenetys/template`, a Next.js template developed in-house at ZENETYS. It enforces a **data-driven** architecture: all the content (texts, pricing, features, comparisons) is centralized in data and translation files. The components contain no hard-coded text.

The FR/EN translations are handled by **next-intl**, with a dynamic client-side language switch. The export is fully static (`output: "export"`), which allows deployment on any CDN without a Node server.

## Features {#features}

![The key features of the SaaS offering, with a preview of the log volume dashboard (fictitious data)](/images/projects/logvault/features)

- **Bilingual FR/EN** — dynamic language switch via next-intl
- Built-in **dark mode**
- **Data-driven architecture** — all the content is configured in `data/` and `messages/`, zero hard-coded text in the components
- **Pages**: home, on-premise, pricing, contact, terms of use
- **Comparison table** LogVault SaaS vs LogCenter On-Premise
- **Contact form** with a topic selector and anti-spam
- Interactive **animation** on the home page

![The pricing page, with the three plans Essential, Professional and Enterprise](/images/projects/logvault/pricing)

![The comparison table between LogVault SaaS and LogCenter On-Premise](/images/projects/logvault/comparatif)

## Challenges {#challenges}

### Serverless internationalization

next-intl in static mode requires pre-generating every page for every locale at build time. Configuring i18n routing with `output: "export"` calls for specific handling of middlewares and redirects, which the internal template encapsulates.

### Integration with the internal template

`@zenetys/template` enforces strict structure conventions. Adapting it to the specific needs of LogVault, extra pages, custom components while staying compatible with the template updates required separating clearly what belongs to the template from what is specific to the project.
