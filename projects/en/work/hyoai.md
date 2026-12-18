---
description: "100% in-browser chat interface for any OpenAI-compatible LLM, by ZENETYS."
longDescription: "Static, serverless chat interface for any OpenAI-compatible LLM (llama.cpp, vLLM, Ollama...), developed and open-sourced by ZENETYS. The browser talks directly to the inference server, compares up to four models side by side, calls tools and MCP servers, and keeps conversations in the browser, grouped into projects with their documents."
article: "https://www.zenetys.com/en/news/hyoai-an-ai-chat-client-with-no-backend-in-the-browser/"
---

## About {#about}

HYOAI (**H**ost **Y**our **O**wn **AI**) is a chat interface for talking to any OpenAI-compatible LLM, developed and open-sourced by [ZENETYS](https://www.zenetys.com).
It is a **100% static** front end: no backend of its own, nothing to deploy or secure on the server side apart from the static files. The browser talks directly to the API of your inference server (llama.cpp, vLLM, Ollama, or any OpenAI-compatible endpoint that allows the page's origin).
A demo is available at [tools.zenetys.com/hyoai](https://tools.zenetys.com/hyoai/), the code is published at [github.com/zenetys/hyoai](https://github.com/zenetys/hyoai) and the project is presented in an [article on the ZENETYS blog](https://www.zenetys.com/en/news/hyoai-an-ai-chat-client-with-no-backend-in-the-browser/).
HYOAI is at 1.10.0; the notes of each version are in the releases of the repository.

![HYOAI demo](/videos/hyoai-demo.mp4)

## Why this project? {#why}

Evaluating, comparing and benchmarking LLMs is part of ZENETYS's work for its own technical choices and those of its clients.
The goal was to have a chat client with **no server-side dependency** in order to:

- **quickly test and benchmark** LLM endpoints, from any machine and with no installation
- **check compatibility with the OpenAI API** across different backends (llama.cpp, vLLM, Ollama, public APIs) from a single client
- have a **standalone and portable** client, with no database, no application server to host, and no history stored anywhere other than in the browser

It started as a replacement for the web interface embedded in llama.cpp and became a general-purpose multi-backend client.

## A 100% local architecture {#architecture}

HYOAI ships **no model**: you plug in your own. Configuration goes through a `config.json` file served next to the application, editable without a rebuild (the Configuration page of the settings can override it locally), which describes each model and the endpoint that serves it. When no model is set for an entry, its models are discovered through the `/v1/models` of its endpoint.
Conversations are stored only in the browser: they live in `localStorage`, compressed with lz-string, and only go to the configured inference server, as well as to the tool servers and integrations you explicitly plug in.
The static build can be dropped on any static file hosting (object storage, a CDN, or right next to the inference server).

## Multi-backend {#backends}

A single client talks to several types of endpoints, selectable from the model menu:

- **Local** — Ollama, llama.cpp or vLLM running on your own hardware
- **Remote** — any OpenAI-compatible API that sends CORS headers (OpenRouter for example), or through a same-origin reverse proxy
- **Reasoning** — a "Thinking" switch and an effort selector appear in the menu when `config.json` declares them (for all models or for one entry), with the request fragments to send for each setting. Sending back the reasoning of previous turns (`preserve_thinking`) is optional: disabled by default, it is requested through `chat_template_kwargs` and assumes a model whose template handles it

A model whose address is plain http, outside the loopback, called from an https page is flagged for what it is: the browser may refuse the request as mixed content before it even leaves, and the failure used to look like an ordinary network error. The banner of a model that does not answer, the model menu, the input field and the **Base URL** field of the settings say so, with a link to the guide, without preventing saving. On Chrome 142 and later, the local network permission is enough to reach a model on your own machine or network, as long as the server allows the page's origin with CORS; for Firefox, Safari or a refused permission, the repository ships a small local proxy (`npm run proxy`) that adds the CORS headers.

## Comparing models {#compare}

Compare mode sends the same prompt to **up to four models** at once. Each panel is attached to its own model and can have its own reasoning level (otherwise it follows the global setting), and the layout fits in the URL: a comparison can be bookmarked or shared (the link reproduces the models and the settings, while the conversations stay in the browser that created them).
Closing a panel does not stop its generation: the conversation keeps going in the background (or waits for your approval of a tool call), appears in the sidebar and can be reopened at any time. When only one panel remains, the comparison ends and the conversation continues as a normal chat.

![The same question asked to three models: two answer side by side with their statistics, the third is grayed out as "Indisponible" (unavailable) and left out of the send (public demo, pre-written answers)](/images/projects/hyoai/compare)

As long as the "Automatically disable unavailable models" setting is on, which is the case by default, models that cannot answer are **flagged rather than failing on send**: a model whose server does not respond or no longer lists the model is grayed out as "Unavailable" with the reason and a Retry button, and a model disabled in the configuration is grayed out with its reason. In a chat, the input field is blocked with that reason; in a comparison, the panel is grayed out and left out of the send ("Sending to 2 panes of 3"). Nothing is ever switched to another model without your knowledge.
A silent server is not cut off right away: after 20 seconds (adjustable) with nothing received, HYOAI probes it, and only a failed probe (10 seconds at most) interrupts the request, so a slow llama.cpp on CPU, which answers the probe, is not interrupted.

## Tools {#tools}

A model can call **tools** while it answers. They are disabled by default: a wrench-shaped button in the input field opens a panel with a switch for the open conversation and the list of tool providers, each with the number of tools it brings and a global switch.
When the model requests a call, the application shows the tool and its full arguments and, except for a tool that is already allowed, waits for your decision: **allow once**, **always allow** (that tool only, never a whole provider) or **deny**, in which case the model receives a result telling it that you refused and to carry on without that call. The result then goes back to the model, which answers or requests more calls, run one after the other, each with its own decision.
A response stops after 10 steps by default (adjustable from 1 to 50): you can then continue or ask for a response without tools. A result is capped at 20,000 characters by default and displayed as plain text, never as Markdown or HTML, and a call is cut off after 60 seconds.

![A tool call waiting for a decision: the "Heure actuelle" (Current time) tool and its full arguments, then "Autoriser une fois" (Allow once), "Toujours autoriser" (Always allow) or "Refuser" (Deny) (public demo, pre-written answers)](/images/projects/hyoai/toolcall)

An approval per tool is set in the Tools page of the settings (ask every time, always allow, or hide from the model, in which case the tool is not offered and the model cannot call it). The tools panel in the input field shows how many of a provider's tools are hidden, to explain why a model does not see a tool that was left enabled. The application ships a **Clock** provider with a single tool, **Current time**, to try things out, and plugins can bring others.
On the security side, remote images are not loaded in a response placed after a tool result on its branch: they are shown as a link, which limits what an injected instruction can get out through an image address. Importing a file restores neither the approvals nor the tool settings.

The server must support tools: llama.cpp must be started with `--jinja` (support is read from the chat template), vLLM with `--enable-auto-tool-choice` and a `--tool-call-parser` (and `"tools": true` in the entry), Ollama and other compatible servers through `"type": "openai"` with `"tools": true`.

## MCP servers {#mcp}

Since 1.3.0, HYOAI is also an **MCP client** that runs in the browser. A server is declared in the `mcp.servers` list of `config.json` or added from the MCP servers page of the settings, with an identifier, an address, a name, a transport and headers. Two transports are supported, Streamable HTTP and SSE, with automatic mode trying the first and falling back to the second if the server does not know the first.
Only a server's **tools** are used, not its resources or its prompts, and OAuth is not supported: authentication goes through static headers, typically a Bearer token. Since HYOAI runs in the browser, these headers are sent from the browser, and those written in `config.json` can be read by anyone who loads the page.

Each server is a card in the settings, with a status (connected, authentication, not found, no response, CORS blocked, local network...), a switch, the list of its tools and an approval per tool. The hints declared by the server (read-only, destructive...) are shown as badges, followed by "declared by the server, not verified", and never exempt a call from approval.

![An MCP server in the HYOAI settings: its two tools, each with its approval ("Demander à chaque fois", ask every time) and the "Lecture seule" (read-only) badge followed by "déclaré par le serveur, non vérifié" (declared by the server, not verified) (public demo)](/images/projects/hyoai/mcp)

Nothing connects at startup: a server connects the first time its tools are requested (display of its card, tools panel or a response with tools). Its tool list is capped to protect the model's context (200 tools at most, with a size budget), and the images or audio it returns are replaced by a short note. A model entry can also be limited to certain servers with `mcpServers`.

A per-model option, `recoverToolCalls`, disabled by default, catches the calls that some models write as text in Hermes format rather than through the API, provided the block is complete, at the end of the text and names an offered tool, with the same approval rules. And during a tool exchange, a response that stops without saying why (stream cut off, call truncated or never arrived, empty response after a result) is now reported as an error instead of staying silent.

## Projects {#projects}

Since 1.5.0, a **project** groups conversations that share instructions and a model. It has a name, optional instructions and an optional default model, nothing else: no icon or color. Projects are kept in the browser like conversations. You create one from the **Move to a project** entry of a conversation's menu, or from the box the sidebar shows as long as there are none.
The sidebar is split into sections: pinned conversations at the top, a collapsible section per project (the first five conversations, then a See all button), then the others. A collapsed section keeps a dot as long as one of its conversations is generating or waiting for your approval. A project's instructions act as the system prompt for its conversations: a conversation's system message keeps priority, and they take precedence over the global system prompt. The sidebar search can be limited to a project. Projects are not exported, and the embeddable widget shows none.

1.6.0 adds **documents**: text, Markdown, CSV or PDF files, up to 1 MB each and 5 MB of text per project, that the model must know in every conversation, such as a style guide, a price list or a product FAQ. Only the text is kept, read once when added, and a PDF without a text layer is rejected. Documents are written to IndexedDB, stay in the browser, are not exported and never go out through the widget.
They accompany each request in the system message, after the instructions, fitted to the window of the model that answers. When they do not all fit, the project's **When the context overflows** choice decides: **Truncate**, the default, sends the documents in order until the space runs out and cuts the one that goes over, with a note saying its end was removed, while **Exclude** sends none of them, so the model never works on half a document. The project's Context page shows a gauge per enabled model (what the project shares, the conversation and the space kept for the response), and the model menu of a project conversation reuses these gauges, which makes it possible to see which model absorbs the whole context before choosing one. Sizes are estimates, at four characters per token.

The **New project** dialog asks for the name first, and a name that is already taken is pointed out without blocking the creation. The **Move to a project** picker offers **Create "name"** to create the project and move the conversation into it at once, and the sidebar has a **Projects** heading with a button that creates one at any time. In a wide window, a conversation can also be dragged onto a project of the sidebar, a notice says where it went with an **Undo** button, and the menu of a project has an **Add conversations…** entry; touch screens and narrow windows keep the menus, which do the same.

## Settings {#settings}

The settings window, redesigned in 1.4.0, is no longer made of tabs: it is a navigation list on the left and one page at a time on the right, with nine pages in four groups (Appearance and Behavior; Models, MCP servers and Tools; Data and Configuration; Sampling and Chunking), the generation settings, the most technical ones, coming last. Each setting is a flat row, with its label and a short explanation on the left and its control on the right.
A search field at the top filters the settings as you type, ignoring case and accents, and leads to the setting and its control. A `?settings=` link followed by a page (`appearance`, `behavior`, `models`, `servers`, `tools`, `data`, `config`, `sampling` or `chunking`) opens the wanted page directly, which makes it possible to send someone to the right place.
Models are edited in the Models page, with one row per model, a switch to enable it and a detail view. The JSON fields of the form give way to selectors for image and audio attachments (1.4.2), then to switches and a list of effort levels for thinking (1.5.0). The generated JSON of the Configuration page includes all the keys of the file, including `notice`, `placeholders` and `embedOrigins`, and can replace `config.json` as is (1.4.1). A Changelog page, at the bottom of the list, shows the notes of each version with the installed version open, and a `CHANGELOG.md` file at the root of the repository gathers them (1.4.3).

## Customizing a deployment {#deployment}

A few `config.json` keys adapt the application to a deployment without touching the code: `notice` shows a notice banner, `placeholders` cycles through examples in the input field (1.4.0), and `tools.enabledByDefault` starts the conversations of a reader who has chosen nothing with tools enabled, without ever overriding their choice in the settings (1.6.1).
The `suggestions` key (1.6.0) lists starter prompts, shown under the input field of an empty conversation: one chip per category, which opens onto its suggestions and previews the prompt in gray in the field. A suggestion can carry `"send": false` to write its prompt into the field instead of sending it, which suits "Translate this text:" (1.6.1), and an entry without `items` becomes a direct chip (1.6.3).

## Features {#features}

- **Local conversations** — light index, one `localStorage` key per conversation, debounced writes during streaming, usage gauge and import/export
- **Search** — search in the titles and in the message text of the local history (code excluded, ignoring case and accents), with an excerpt around the match
- **Branches** — editing a message or regenerating a response creates a navigable alternative version
- **Quote & reply** — quote a whole response or just a text selection within a response to anchor the next question
- **Reasoning** — the model's reasoning (`reasoning_content` or `reasoning`) is shown in a collapsible block, and the footer of each response gives its statistics (tokens, tok/s, duration) when the server provides them
- **Math and diagrams** — LaTeX formulas are rendered with KaTeX (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`, without touching "$5 and $10") and Mermaid blocks become diagrams, downloadable as SVG
- **SVG drawings** — since 1.10.0, an `svg` code block has a **Show image** button: nothing is drawn until you ask for it, **Copy** and **Download SVG** stay available, the drawing sits on a white sheet in both themes, and a drawing that is still streaming or invalid stays as code. It is loaded as an image, never inserted into the page: the browser runs no script and fetches nothing from outside
- **Context window** — its size is detected on llama.cpp, vLLM and SGLang, with a maximum delay per probe so that a silent server does not block the interface
- **Automatic compaction** — when the context window fills up, the oldest turns are summarized, a fraction of the window staying reserved for the summary
- **Export** — HYOAI JSON, llama.cpp web interface JSON, OpenAI-format JSONL (to replay on an endpoint or for fine-tuning) and Markdown (to archive), the last two following the active branch and leaving the reasoning out
- **Markdown & sources** — tables, syntax highlighting and a collapsible list of sources under the response
- **Attachments** — images (resized client-side, OpenAI vision format) and audio (mp3, wav) for the models that accept them, PDFs (text extracted in the browser) and text files, by pasting as well as by drag and drop
- **Sampling settings** — a field left empty is not sent and the endpoint applies its own default; parameter names follow the endpoint type (`repetition_penalty` for vLLM, `repeat_penalty` and `dry_*` for llama.cpp)
- **Keyboard shortcuts** — `Ctrl/Cmd+K` for the palette, `Ctrl/Cmd+B` for the sidebar, `Ctrl/Cmd+Shift+O` for a new conversation
- **Appearance and languages** — light, dark or system, six appearances (Soft, Flat, Contrast, Warm, Forest, Dim) and a bilingual FR/EN interface, which opens in the language of the settings, otherwise in the browser's if it is French or English, and in English for any other, the widget staying in French without a `lang` parameter
- **Responsive** — on mobile, menus open as bottom drawers (handle, swipe, safe-area), the command palette becomes a sheet that follows the visible area, with a Search button in the header, and menus, dialogs and the input field stay usable by keyboard through the Radix primitives
- **Animations** — state changes are softened (collapsible blocks, tool calls, fade between two themes), a settings switch, added in 1.7.0, disables them and the system's reduced-motion setting is always respected
- **Direct typing** — since 1.7.0, when nothing takes the text, typing focuses the input field and the character lands in it

## Embeddable widget {#embed}

Beyond the full application, HYOAI can be embedded in a third-party page as an iframe widget. It writes very little: the minimal variant keeps nothing and the variant with a sidebar keeps only the index and the conversations, without the settings. Tools and MCP servers are not available in it.
A `postMessage` bridge links the host page to the widget, provided its origin is listed in `embedOrigins`: the host pushes a system prompt, a language or a theme on the fly, injects a conversation turn, or launches a command in "headless" mode whose response is streamed back to it. Since 1.6.2, a command can carry its own system prompt, temperature, maximum number of tokens and thinking, an `abort` message cancels it, a `width` parameter sets the width of the column, and the `ready` message announces the widget's version and its `capabilities`, which lets the host test a feature before using it. 1.6.3 also lets it send its own starter suggestions and its prompt text. 1.7.3 gives it what it needs to size what it sends: a `budget` message gives the model's context window, its origin and the number of tokens the host can send (`getBudget` asks for it again), a `usage` message reports the exact tokens of a generation, a failure carries a `code` and, for a context overflow, the tokens needed and the window offered, and `newConversation` starts over from a blank conversation without destroying the frame.
The [`docs/embed.md`](https://github.com/zenetys/hyoai/blob/master/docs/embed.md) guide covers the URL parameters, storage isolation, the handshake, sizing and the security points.

## Integrations {#integrations}

`config.json` accepts an `integrations` array that hooks a predefined action of the interface to an external HTTP endpoint, without touching the code: adding an instance is a simple configuration edit, a new kind of action requires code.
The only existing kind (`kind`) is `feedback`: it adds thumbs up and down under the responses of the targeted models (all of them, or those listed in `models` with a fixed `model`) and sends the question, the response, the rating, the comment and the reasoning state by JSON `POST` (configurable method and headers).
An unknown or malformed entry is ignored rather than making the whole configuration fail.

## Plugins {#plugins}

The content of the `plugins/` folder is ignored by git, which makes it possible to add server types there **at build time**: you drop in a folder, rerun `npm run dev` or `npm run build`, and it is picked up. Without a plugin, the application builds and works as before, which avoids keeping in the core what is specific to a single deployment: the transport of a private backend lives in a plugin.
A plugin can bring its own server type, its translations and tool providers, and report what it does through generic events for activity, cited sources and per-step durations, rendered the same way for all. An entry whose type no installed plugin handles stays in the configuration and is shown grayed out in the model selector, with the matching explanation. The contract is documented in the repository.

## Tech stack {#tech}

Built with **Next.js** (App Router, static export in production), **React 19** and **strict TypeScript**, HYOAI uses **Tailwind CSS v4** and **shadcn/ui** (Radix primitives through the unified `radix-ui` package).
Added to that are next-themes for light, dark and the system theme, six appearances (skins) switchable through a dedicated `data-skin` attribute, next-intl (FR/EN, no routing), react-markdown with remark-gfm and rehype-highlight, remark-math and rehype-katex for formulas, mermaid for diagrams, the official MCP SDK, pdfjs-dist for reading PDFs, zod to validate the configuration, the MCP servers and the stored conversations, lz-string for conversation compression and vitest for unit tests.
The project is released under the **Apache 2.0** license.

## Community {#community}

Several contributions in 1.0.2 come from community pull requests, credited in the release: Mermaid diagrams, KaTeX formulas and context window detection on vLLM and SGLang by Tobias, the optional sending of the previous reasoning to the model (`preserve_thinking`) by cptjerry.

## Resources {#resources}

- **Source code** — [github.com/zenetys/hyoai](https://github.com/zenetys/hyoai), released as open source by ZENETYS
- **Live demo** — [tools.zenetys.com/hyoai](https://tools.zenetys.com/hyoai/)
- **Guides** — [`docs/`](https://github.com/zenetys/hyoai/tree/master/docs): models, tools, MCP, comparison, interface tour and [`embed.md`](https://github.com/zenetys/hyoai/blob/master/docs/embed.md) to embed HYOAI in a third-party page
- **Article** — [HYOAI: an AI chat client with no backend, in the browser](https://www.zenetys.com/en/news/hyoai-an-ai-chat-client-with-no-backend-in-the-browser/), on the ZENETYS blog
- **Article** — [HYOAI from 1.1 to 1.7: compare mode, tools, MCP, projects and the embedded widget](https://www.zenetys.com/en/news/hyoai-from-1-1-to-1-7-compare-mode-tools-mcp-projects-and-the-embedded-widget/), on the ZENETYS blog
