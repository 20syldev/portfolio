---
description: "Serverless JSON viewer and Vue/Vuetify table component, by ZENETYS."
longDescription: "Serverless JSON viewer and browser, developed and open-sourced by ZENETYS: from a URL or an uploaded or pasted JSON, the data is displayed as an object view or a table (generated headers, sorting, pagination, resizable columns, CSV export). Its AutoTable component is published on npm as @zenetys/ztable. I contributed to its maintenance."
---

## About {#about}

Ztable is a **serverless JSON viewer and browser**, developed by the [ZENETYS](https://www.zenetys.com) team and released as open source under the MIT license.
From a URL (JSON file or API endpoint), an uploaded JSON file or a pasted JSON, the tool displays the data as an object view or a table, with nothing to install on the server side.
Its table component, **AutoTable**, is also published on [npm](https://www.npmjs.com/package/@zenetys/ztable) to be reused in other Vuetify interfaces.
I contributed to the maintenance of the package; the core of the project is the team's work.

## How it works {#views}

- **Object view** — the key/value pairs of an object, displayed as they are
- **Table view** — the headers are generated from the data, with pagination and many formatting options
- **Navigation** — nested arrays and objects appear as links that go down one level; a breadcrumb and a tree of the JSON structure let you go back up
- **Sharing** — for a remote source, the URL, path, type and configuration are kept in the address: sharing the URL therefore shares the view (this does not apply to a pasted or uploaded JSON)

## The AutoTable component {#autotable}

- **Sorting and pagination** — sorting by column, with customizable sort functions, and optional pagination (pages of 50, 100 or 150 rows, or show everything; 50 by default)
- **Columns** — resizable and reorderable by drag and drop, with a menu to show or hide them; the preferences are kept in the browser
- **Cells** — copy to the clipboard, text or HTML formatting per column, tooltips and truncation
- **Selection** (optional) — checkboxes per row, with range selection via `Shift` + click
- **CSV export** — a toolbar button exports all the loaded rows to CSV, not only the displayed page; CSV is only an output format, the incoming data being JSON

## Usage {#usage}

AutoTable is a **Vue 2.7** component for **Vuetify 2**: Vue, Vuetify and axios are peer dependencies, to be installed on the application side.

```bash
npm install @zenetys/ztable
```

```js
import AutoTable from "@zenetys/ztable";

export default { components: { AutoTable } };
```

The component can also be loaded from a CDN with its UMD build: it then registers itself under the `<auto-table>` tag as soon as Vue is present. The full procedure is in the [README](https://github.com/zenetys/ztable#readme).

## In the ZENETYS ecosystem {#ecosystem}

- **Kompot** — Kompot's web interface relies on AutoTable for its tables
- **Zenetys Tools** — Ztable is presented in [the ZENETYS tools portal](/en/project/zeportal), in its built-in viewer

## My contribution {#contribution}

I took part in maintaining the package in October 2026: **five commits**, included in version 2.1.17, published on npm by the team.
The core of the component — table, tree, preferences, export — is the work of my colleagues; my part covers dependencies, the build and documentation:

- **Node identifiers** — `vue-uuid` is replaced by a simple local counter, which removes a dependency just to number the tree nodes
- **Dependencies** — axios (0.28 to 0.34) and Vite (4 to 7) are updated, unused dependencies removed and misplaced ones moved to `devDependencies`, which closes the Dependabot alerts on axios and Vite; Vue, Vuetify and axios remain peer dependencies, and the package published since 2.1.17 has no dependencies of its own left
- **Publishing** — a `prepack` script builds the library before packaging, so that the demo build is not published in its place, and the package now ships only `dist` and the sources of `lib`
- **CDN and documentation** — the axios version is updated in the README's CDN example and in the standalone demo, and the Node.js prerequisite (20.19 or 22.12) is documented, as Vite 7 requires

## Tech stack {#tech}

The component is written in **JavaScript** and **Vue 2.7** single-file components, on **Vuetify 2**, with **axios** as a peer dependency.
The library is built with **Vite 7** in ESM and UMD, along with its stylesheet, and the project is released under the **MIT** license.

## Resources {#resources}

- **Source code** — [github.com/zenetys/ztable](https://github.com/zenetys/ztable), released as open source by ZENETYS
- **npm package** — [@zenetys/ztable](https://www.npmjs.com/package/@zenetys/ztable)
- **Live demo** — [tools.zenetys.com/ztable](https://tools.zenetys.com/ztable/)
