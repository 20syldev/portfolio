---
description: "ZENETYS's platform for collecting, archiving and visualizing logs, hosted as SaaS under the name LogVault."
longDescription: "A log management platform published by ZENETYS under the MIT license: glue scripts, configurations and examples around Elasticsearch, Kibana and rsyslog to collect, archive, parse, index and visualize logs. I contributed to its Vue.js web interface, which tracks the volume of logs received per machine and lets you download the archives."
---

## About {#about}

LogCenter is the log management platform of [ZENETYS](https://www.zenetys.com), designed to **collect, archive, parse, index and visualize** logs. The public repository gathers the glue scripts, configuration files and examples used to build it, under the MIT license.
The same platform is hosted by ZENETYS as SaaS under the name **LogVault**, whose marketing site has its own page: [LogVault](/en/project/logvault).
I contributed to the archives web interface, developed in Vue.js, the rest of the platform being the team's work. The code is published at [github.com/zenetys/logcenter](https://github.com/zenetys/logcenter) and the project is presented on the [LogCenter page of the ZENETYS site](https://www.zenetys.com/zlab/logcenter/).
This LogCenter has nothing to do with the one on the [Logs](/en/project/logs) page, a personal interface for the logs of my API.

## Why this project? {#why}

A log platform continuously receives, archives and indexes streams from very different sources. You still need to be able to answer a few questions simply: how much does the platform receive, from which machines, and how do you retrieve the archives for a given period?
The archives web interface meets these needs:

- **track what the platform receives**, with the volume received and the volume indexed over a period
- **compare machines** with each other, hour by hour, day by day or month by month
- **download the archives** of a specific hour without going through the command line

On the LogVault side, the SaaS offering highlights regulatory compliance (GDPR, NIS2, DORA) and observability.

## The platform {#platform}

The repository is an assembly of building blocks, written mostly in Shell, with some Ruby, Lua and Python as well:

- **Command-line tools** — administration scripts, including an `es-*` family for Elasticsearch and a `kbn-*` family for Kibana, as well as `zlccli`, whose `list-archives` command feeds the weekly report
- **Collection** — example rsyslog configurations, notably to forward logs to Elasticsearch or to read files, with Lua libraries loaded by rsyslog to parse URLs, for example
- **Per-source addons** — one folder per type of source, such as `fortigate`, `panos`, `o365`, `winlog`, `squid` or `haproxy`. Others cover the audit logs of the ModSecurity (`modsecurity-audit`) and Coraza (`coraza-audit`) web application firewalls, as well as Exchange message tracking (`exchange-msgtrk`), with a Kibana listing for ModSecurity and Exchange
- **Archive signing** — the `fsig`, `sigfiled` and `find-unsigned-logs` tools sign the log archives and find the ones that are not signed yet
- **Configuration examples** — Elasticsearch, Kibana, HAProxy, keepalived, lighttpd, systemd and SELinux
- **Weekly report** — `generate-weekly-report` produces an HTML report of the week's consumption, with the space used by the archives and by Elasticsearch
- **Packaging** — a `logcenter.spec` file and an `rpmbuild-docker` script to build an RPM package

## The archives interface {#ui}

The web application is titled "Volume reçu sur la plateforme LogVault" ("Volume received on the LogVault platform"). It talks to CGI scripts, including `get-archives.cgi`, written in Bash, which returns the requested archives.

- **Volume per period** — a chart of the volume received and the volume indexed, by hour, day, week or month, with navigation by day, month, quarter or year
- **Navigating through time** — a click on a bar or on a cell drills down to a finer period, from the year to the month and then the day
- **Per-machine table** — the volumes of each machine, 25 rows per page and fixed headers
- **Machine filter** — a multiple selection, where machines can be displayed under an alias that is edited by double-clicking
- **Archive download** — from a cell of the table in day view, after a confirmation
- **Header** — the name of the user, a link to Kibana when it is available, the space used by the archives and by Elasticsearch relative to the planned maximum, the logout and a logo that follows the light or dark theme
- **Visible errors** — a message appears when the data cannot be retrieved

## My contribution {#contribution}

The interface already existed before my first commits (February 2025): 43 of my 45 commits, spread until February 2026, are about it, the other two about the weekly report and a CGI script. The machine aliases and the platform itself are the work of other team members.

- **Header and identity** — the username, the Kibana button and the logout, the light and dark logo following the system preference, then a logo that links to the ZENETYS site
- **Archive download** — the first version dates from February 2025. In November 2025, I switched it to a native form submission, without axios, so that the browser opens its download window directly, and `get-archives.cgi` now accepts that format too
- **Chart and table** — they recompute according to the selected machine filter
- **Table** — 25 rows per page by default, and the name of each machine in a tooltip
- **Sorting** — a natural sort of IP addresses, compared octet by octet, and of machine names
- **Style** — several passes on the global styles, the search bar, the buttons, the filters and the width of the content
- **Weekly report** — the usage bars are capped at 100%, so that an overrun no longer makes the gauge overflow

## Tech stack {#tech}

The interface is built on **Vue 3** and **Vite**, with **Vuetify** for the components, **Chart.js** (via vue-chartjs) for the charts and vue-router for navigation, in JavaScript. The rest of the platform relies on **Elasticsearch**, **Kibana** and **rsyslog**, assembled by Shell, Ruby, Lua and Python scripts.
The project is released under the **MIT** license.
