---
description: "A tool to build log parsing rules by clicking on the values, by ZENETYS."
longDescription: "Static web application, under development at ZENETYS, that helps write log parsing patterns: from a block of about 1000 syslog or journald documents, you click on the values, Parzen suggests the fields and their types, then exports the rules as JSON, YAML, regex, RSYSLOG, Elastic, Logstash or Grok. The parsing happens in the browser, and a plugin system adds sources such as Elasticsearch."
---

## About {#about}

Parzen helps build the parsing rules (the _patterns_) for logs. You give it a block of about 1000 syslog or journald documents, you click on the values that matter, it suggests the fields and their types, and you export the resulting rules.
It is a static web application, developed for [ZENETYS](https://www.zenetys.com): the parsing happens in the browser, with no application server. Only a source enabled by a plugin (Elasticsearch, for example) contacts the server you point it to.

The project is **under development** (version 0.7.0, with 0.1.0 dating from December 1, 2026). It has neither a public repository nor an online demo, which is why this page has no link: it describes the tool as it is today, and it will change with it.

## Why this project? {#why}

Writing a log pattern is thankless work: the syntax is restrictive, every device writes its lines in its own way, and you have to test the rule on enough lines that it does not break on the very next one.
The initial idea, an interface that strongly assists this step, rests on a working hypothesis: a log centralization platform (rsyslog and Elasticsearch) where the logs of all devices first arrive unqualified, in syslog format. Parzen takes a small sample of them, helps parse it, then produces the rules that will allow finer indexing.

## How it is used {#usage}

- **Import** — a file (JSON, a list of documents wrapped in an object, JSON lines or plain text), chosen or dropped onto the window, or lines pasted with `Ctrl+V`; at most 1000 lines are read, and the window says when the file contained more
- **Choose a scope** — the scope tool suggests, among the imported lines, those that look alike and that the rule must cover
- **Click on the values** — in the detail of a line, each word becomes a column that you name and type (IPv4 address, integer, RFC 3339 date, MAC address, word, string…); neighboring words join into one column (`MESSAGE[1+2]` gives "Accepted publickey"), and a word that is already split can be split again or cut into a nested part
- **Include by wildcard** — on a value, `*` replaces any characters (`local4.*`): the funnel suggests "everything that starts like this" from a value, the query field accepts a wildcard typed by hand (`_HOSTNAME=web*`), the wildcard is shown and edited in the tree, and it is also used in the exports (REGEX, GROK, ELASTIC, LOGSTASH, JSON and YAML; RSYSLOG, where liblognorm cannot write a wildcard, keeps the capture and notes in a comment that these values are not enforced); a wildcard cannot be excluded with `!=`, you have to write the exact value
- **Filter and track coverage** — the table is virtualized, the columns can be reordered by drag and drop, by menu or with the keyboard (`Alt+Shift+←` and `→`), each column has its menu and its filter, and the rules panel shows what the chain captures and what remains
- **Export** — the rules come out as JSON, YAML, REGEX, RSYSLOG, ELASTIC, LOGSTASH or GROK, with a header comment in French or English

Choosing a specific type for a column replaces its included values with "any value of that type", with an alert that lets you undo. The analyses of a plugin source are saved in the browser (eight at most), unlike those of an imported file or of pasted lines. A saved analysis is renamed in place and deleted with an "Undo".
The command palette, a list of shortcuts, an Analyses button in the header, a first-visit tutorial that you can skip, the light and dark themes and the interface in French and English complete the whole. The layout adapts to short screens and phones, and once the first frame is displayed, the application prepares its computations (shapes, scope suggestions) in small slices when the browser is idle, so as not to delay the first display.

## The engine {#engine}

The parsing is done by an engine written in TypeScript, **without React or Next**: it reads a line (parse, words, paths, types, dates), runs the chain of rules, computes the recurring shapes and produces the exports. It writes no interface text: the labels, the errors and the warnings are message keys that the interface translates.
The RSYSLOG exports write the included values into liblognorm rules, literals for one value and an alternative for several, up to 8; beyond that, or when the JSON lines write the value with their own escaping, the capture stays and a comment says that the values are not enforced, and why. The excluded values are never carried into the rule, liblognorm having no negation.
A parity test compares the engine with its old JavaScript version when it is available, and each intended difference is declared there, function by function.

## The plugins {#plugins}

Parzen stays a generic tool: a source specific to an infrastructure is a plugin, never core code.

- **A typed contract** — a plugin has an identifier, a label, an icon, a form described by fields (text, password, URL, number, list, text area, switch, duration, time range) that the core draws with its own components, and a `load` function that returns flat documents; it can also add export formats
- **Two official plugins** — `example` (made-up documents, with a CSV export) and `elastic`, an Elasticsearch or OpenSearch source called from the browser (index, Lucene or DSL query, time range, mapping of the ECS fields), with a small optional Node proxy for clusters without CORS
- **Robustness** — each manifest is checked at load time, each call goes through a guard and each render through an error boundary; an invalid manifest is discarded at load time, an expected failure is shown translated and any other one disables the source until the page is reloaded, with its reason, without disturbing the rest
- **Secrets** — kept in the browser only if you ask for it, never saved in an analysis, and an address field refuses credentials

With no plugin enabled, nothing appears in the interface, not even grayed out.

## Tech stack {#tech}

The application is written in strict **TypeScript** with **Next.js 16** (App Router, static export for GitHub Pages) and **React 19**, with **Tailwind CSS v4**, **shadcn/ui** (Radix), Lucide, **next-intl** for French and English and **@tanstack/react-virtual** for the table.
The tests run with **Vitest**, Testing Library and jsdom for the components: they test what the user does, with the labels read from the catalogs, without snapshots. The project is checked by ESLint v9 and Prettier, with conventions some of which are enforced by the linter (file names, import order, no native `title`) and the others kept by hand (comments, ASCII characters).
