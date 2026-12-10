---
name: "Draw.io Plugin for YaNa"
description: "Draw.io plugin that draws a network diagram from the YaNa API and colors its switches by state, for ZENETYS."
longDescription: "JavaScript plugin for Draw.io (diagrams.net) that generates a basic diagram of a network from the YaNa API: switches, the links between them, ports, VLANs, speed and duplex. Devices are colored according to their live state, and an automatic layout arranges the graph."
---

## About {#about}

This plugin for **Draw.io** (diagrams.net) generates a basic diagram of a network from the data of **YaNa**, a REST API, and colors each device according to its live state, thanks to the **Live.js** plugin, which queries a second API (Kompot). It was developed for [ZENETYS](https://www.zenetys.com) and its code is published at [github.com/20syldev/drawio-ext](https://github.com/20syldev/drawio-ext).
I wrote the `yana.js` plugin between December 2024 and February 2025. The repository originally contained a single plugin, **Live.js**, which updates the elements of a diagram from a REST API: it had been written by the team before I got involved and was removed from the repository when `yana.js` was added, but `yana.js` still relies on it.

## Why this project? {#why}

Rather than drawing a network diagram by hand, the idea was to create it from the data that the APIs already expose, and to add a live state color for each device.
The goal was therefore to:

- **generate the diagram from the data** — pick an entity, and get its switches and their links without drawing anything
- **show the state of the devices** — one color per device, computed from the live API
- **stay inside Draw.io** — the result is an ordinary diagram, which you can move around, extend and save like any other

## From network to diagram {#graph}

The plugin adds entries to the Draw.io toolbar: **Select APIs**, **Select Entity**, **Load**, **Re-update**, **Reset** and **Force Layout**. The workflow comes down to a few steps:

1. you enter the address of the live API (Kompot) and the one of the YaNa API
2. the plugin lists the available entities and you pick one, for example a network or a group of devices
3. it fetches in parallel the entity's switches, their links and their interfaces, then draws the graph
4. an organic layout, computed with Draw.io's `mxFastOrganicLayout` layout, spreads out the elements

Each device becomes a box carrying its name (without the domain) and its first IP address, whose size and font grow with its number of connections. It also carries a link to Kompot, filtered on its name.
Links are only drawn between known switches, with a single link per pair of switches even if both ends declare it, and their color depends on the speed and the duplex: red below 1 Gbit/s or for the duplex value 2, black otherwise.
Each end of a link carries a label with the port name. The VLANs shown (`Tag` and `Untag`, the native VLAN being underlined in `Untag`) are those of the source port of the link.

![The plugin generates the network diagram from the API: each port is labeled (name, tagged and untagged VLANs), the colors reflect the state of the devices and the slow link appears in red. Here, a zoom on part of the diagram of a fictional entity, with demo data](/images/projects/drawio-ext/schema)

## Live state colors {#live}

The colors come from Live.js. For each device, `yana.js` writes `live.property.fillColor` and `live.property.fontColor` attributes whose expression calls the `cState` function from the host data returned by the live API. The first device carries the declaration of this data source, which all the others then share.
The `cState` function, defined in `PreConfig.js`, maps the host state code returned by the live API to a background color and a text color:

- **gray** — codes 0 to 2, and a device unknown to the API
- **green** — codes 3 and 4
- **orange** — codes 5 to 7
- **red** — codes 8 and 9

The API addresses and the chosen entity are saved in the data of the diagram's root cell, visible in "Edit Data", with default values that point to ZENETYS's APIs and the `demo` entity. A reopened diagram therefore picks its source back up without anything to retype.

## Moving devices {#layout}

When you move a device with the mouse, the plugin sets the `yana.moved` attribute on it. The idea was that **Force Layout** would rerun the layout only on the devices that have not been moved, but that is not what happens: Draw.io's organic layout (`mxFastOrganicLayout`) rebuilds its own list of elements on every run, and therefore ignores the one the plugin gives it. A device moved by hand is repositioned like the others (checked with Draw.io 24.7.1 and 24.7.17). A move with the keyboard does not set this flag.
**Reset** empties the diagram.

## Installation {#install}

Plugins are disabled in the browser version of Draw.io: the README points to the desktop version 24.7.17. The plugin works from **24.7.1** to **24.7.17** (both tested), but not on **32.6.10**, where the toolbar's `addMenuFunction` function, which it depends on, no longer exists; the versions in between have not been tried. It then loads in one of the three ways described:

- **At startup** — by declaring `yana` in the plugin registry from `PostConfig.js`, then loading it with `App.loadPlugins`
- **On demand** — through the URL, with `?plugins=1&p=<id>` for a plugin already declared in `App.pluginRegistry`
- **In custom plugin mode** — with `window.ALLOW_CUSTOM_PLUGINS = true`

The repository also provides a `PreConfig.js`, adapted from Draw.io's file and meant to be used as a base: interface in English or French, local saving only, cloud storage, welcome screen and PWA disabled, as well as the color functions used by the live attributes. A few settings still have to be filled in there, and `PostConfig.js` is edited by hand, as the README describes.

## Tech stack {#tech}

The plugin is written in vanilla **JavaScript**, in a single file of about 600 lines with many comments, with no npm package or build step. It relies on Draw.io's plugin API, on the mxGraph graph library that it exposes and on the Live.js plugin.
It queries the YaNa API with `fetch` (the list of entities, then the devices, an export of the links and the interfaces of the chosen entity) and loads the Montserrat font for the labels. The project is released under the **MIT** license.
