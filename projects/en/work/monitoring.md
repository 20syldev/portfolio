---
description: "Monitoring interface and API backed by Elasticsearch, by ZENETYS."
longDescription: "ZENETYS's internal monitoring tool, rebuilt from scratch: a Node.js API that exposes the alerts stored in Elasticsearch over REST and a web interface in vanilla JavaScript, with no framework or build step, to sort, acknowledge, follow, comment on and share them, on desktop as well as mobile."
---

## About {#about}

Monitoring is the **monitoring** tool used internally by [ZENETYS](https://www.zenetys.com) to follow the alerts of its infrastructure and its customers'.
It has two parts: a **Node.js API** that reads the alerts in Elasticsearch and exposes them over REST, and a **web interface** that displays them and refreshes itself every 30 seconds.
The alerts come from the team's existing ingestion pipeline; I built the interface and the API from scratch. They used to be viewable with Kibana, and I wanted a more integrated and customizable solution.
The tool is internal: it has no public demo and no published code.

![Monitoring dashboard: current alerts, latest returns to normal, support tickets and recent activity, with fictional data](/images/projects/monitoring/home.webp)

## Why this project? {#why}

Kibana can display Elasticsearch documents, but it cannot organize the work of a monitoring operator: spotting what is urgent, saying you are on it, leaving a trace for the team, opening the right graph.
The goal was therefore to:

- **gather on a single screen** the current alerts, the recent state changes, the activity over the last few hours and the status of the support tickets
- **act directly on alerts** — acknowledge, follow, disable, comment on or share them — without leaving the table
- **adapt to the way the team works**: filters by customer, adjustable display, keyboard shortcuts, kiosk mode for a permanent display

## The interface {#ui}

The interface is written in **vanilla HTML, CSS and JavaScript**: ES modules load HTML templates on demand, with no framework, no dependency and no build step. The layout components, the state badges and the CSS animations are homemade.
It also reloads itself when the server has restarted.

- **Alerts table** — device, indicator, state, duration and check output, with colored critical, warning and unknown badges
- **Confirmed and unconfirmed** — a state change less than five minutes old stays in a separate panel, and moves to the main table once confirmed; one view groups everything, paginated as you scroll
- **Sorting by urgency** — first the alerts under an active SLA that nobody has taken on, then those outside the SLA, then those already acknowledged or disabled; within each group, by severity (critical, unknown, warning) then by device criticality, with the oldest first for those under SLA
- **Response times** — for critical alerts under an active SLA contract, a tooltip gives the time left before the breach (or how long the breach has lasted), and the badge animates as the deadline approaches
- **Details panel** — device identity, state, duration, last event, output and comments, collapsible by section
- **Activity graph** — a minute-by-minute histogram of the states received over the last few hours, and a clock
- **Ticket counters** — boxes fed by the support statistics, whose thresholds switch to warning then to critical, and can blink after a delay
- **Search and filters** — a full-text search, filters by state and by action, and shortcuts by customer; the view, the search and the filters are reflected in the URL so they can be shared or reloaded
- **Settings** — row height, disabling animations, clock, notifications and toolbar behavior
- **Kiosk mode** — the `kiosk=1` parameter enables notifications and disables tooltips for a permanent display

The interface also adapts to small screens with dedicated components rather than a simple resize: alerts become **cards** instead of table rows, search and filters move into a **drawer**, and the details open in a **sheet** that slides up from the bottom. Multiple selection is done with a long press.

## Acting on alerts {#actions}

Each alert can be **acknowledged**, **followed** or **disabled**, individually or through multiple selection, and receive **comments** shared with the team. The user is identified by the reverse proxy, and their actions appear in the notifications.

![Details panel of a critical alert: device identity, state and check output, team comment and buttons to acknowledge, follow or disable, with fictional data](/images/projects/monitoring/detail.webp)

- **Keyboard** — arrows to move through the rows and shortcuts for the actions; holding `Ctrl` while hovering a row, or pressing the left and right arrows on the selected row, reveals the action buttons
- **Email sharing** — the alert is sent, to support by default, to one or more recipients within the company, with a link to the view filtered on that device and indicator; several alerts can be grouped in a single message
- **Graphs and monitoring** — from an alert, one click opens the indicator's graph in Grafana or the service page in Thruk
- **Notifications** — the alerts of the last fifteen minutes and the team's actions appear at the top right, and are dismissed one by one

## The API {#api}

The API is an **Express** application in ES modules that also serves the interface as static files. It exposes over REST the reading of alerts, batch actions, comments, notifications and emails.
Most reads and actions are **JSON templates** of Elasticsearch queries, which lets them evolve without touching the code.

- **Search and pagination** — a search parameter filters on all fields, filter and sort parameters narrow the result, and the full view is paginated
- **Configurable counters** — each ticket box is defined in a configuration file by a bilingual label, an arithmetic formula on the statistics and thresholds; the file is reloaded as soon as it changes, without a restart
- **Demo mode** — an environment variable blurs devices, IP addresses, sites, contacts and comments in the interface

## Tech stack {#tech}

The server runs on **Node.js** with **Express**, **node-fetch** to talk to Elasticsearch, **nodemailer** for emails, **cors** and **dotenv**; most of the setup is done through environment variables.
The interface bundles no library: vanilla JavaScript, the **Inter** variable font and **Lucide** icons as SVG.
The project is checked with **ESLint** and **Prettier**.
