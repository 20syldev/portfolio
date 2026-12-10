---
description: "A collaborative chat application where you can address internal AI models, by ZENETYS."
longDescription: "Collaborative chat application developed at ZENETYS: private or public conversations in real time over WebSocket, internal AI models that you address from the chat and whose reply streams in for all members, and a voice mode with a wake word. The interface is plain HTML, CSS and JavaScript with no framework, backed by a Node.js server and PostgreSQL."
---

## About {#about}

Lyah is a **collaborative chat** application, started in March 2025 at [ZENETYS](https://www.zenetys.com), where colleagues talk to each other and can address the internal AI models from the conversation.
The project brings together a **web interface** in HTML, CSS and JavaScript, a **Node.js server** that exposes an HTTP API and a WebSocket channel on top of PostgreSQL, and three **Python agents** written by the team. The code is internal to ZENETYS.
I designed and developed the interface and the Node.js server, the Python agents being the team's work.
It has since been replaced by [HYOAI](/en/project/hyoai).

![Lyah demo](/videos/lyah-demo.mp4)

## Why this project? {#why}

Lyah brings a team messaging app and access to ZENETYS's internal AI models together in one interface.
The goals were to:

- **chat with several people** — private or public conversations, invitations, mentions and notifications, as in a classic messaging app
- **query the AI models from the conversation** — each model is an AI-type account, which you pick in the selector or address with `@name`, and whose reply is visible to all members of the chat
- **collect feedback** — each model reply can be rated with a thumbs up or down, to improve the models

## The interface {#interface}

The interface is written by hand, with no framework or build step: JavaScript modules, stylesheets split by component and a server that serves the files directly.

- **Conversations** — a collapsible sidebar lists the chats, with favorites, customizable icons, renaming by double-click and a context menu (users, privacy, ID to copy, leave, delete)
- **Groups** — a chat is private or public; its creator invites accounts with an autocomplete input, which leaves out members and pending invitations, and you can ask to join a public chat
- **Mentions and notifications** — typing `@` suggests accounts, users and AI models: choosing a user mentions them and sends them a notification, choosing a model addresses the message to it; invitations, requests and mentions arrive in a notifications panel
- **Search** — a single window searches messages, chats and users, with a filter by type
- **Messages** — rendered in Markdown with syntax highlighting for code and HTML sanitizing, the last twenty on opening, then ten more each time you load further up
- **Profile** — uploaded photo or initials generated on the server, editable display name, online or idle status
- **Appearance** — light, dark or system theme, two interface modes (normal and wide) and four languages: French, English, German and Spanish
- **Keyboard shortcuts** — a series of `Alt` combinations for search, settings, theme, language or the menu, listed in a dedicated window
- **Responsive** — the interface adapts to all screens, a swipe to the right opens the sidebar and a swipe to the left closes it; an installable web app (manifest and service worker) caches the styles and the font

## Real time and data {#realtime}

Users' messages go through a **WebSocket**: the client sends it named actions (send or delete a message, invite or remove a user, rename a chat, change its icon or its privacy, read a notification...). The server saves them in PostgreSQL then broadcasts them to the members of the chat concerned.
The HTTP API handles the rest: authentication, avatars, the list of models, search, chat creation, as well as AI and voice, whose replies are saved on the server then relayed over WebSocket.

- **Delegated authentication** — the identity is passed on by the reverse proxy, the account is created on the first visit and a one-hour session is extended as long as you are active, with at most five sessions per account
- **Re-checked sessions** — the session and the account are checked when the WebSocket opens, then on every message received
- **Presence** — a user is online if seen in the last two minutes, idle for up to five minutes
- **Soft delete** — deleted messages and chats stay in the database with a deletion date
- **A compact schema** — seven tables: accounts, chats, messages, sessions, chat memberships (with last message read and favorite), notifications and feedback on the models

## AI models and voice {#ai}

An AI model is an AI-type account, with its own configuration. When a user sends a message with an active model, their browser calls the API, which talks to one of the two types of services declared in the configuration: the ZENETYS **internal service** or an **OpenAI-compatible endpoint**. Before each request, the server checks that the service is available: an unreachable model is no longer selectable, rather than letting a send fail.
The reply is read as a **stream** then relayed over WebSocket to all members of the chat, so everyone sees it being written live. The complete message is saved at the end, with its reasoning, its sources and its statistics.

- **Disabled by default in groups** — in a chat with several members, the model is disabled by default; you then call it one message at a time with `@model text` at the start of a message, or by re-enabling it in the selector
- **Reasoning** — a switch asks the model to think, and the reasoning is shown in a block before the reply
- **Sources and statistics** — the cited sources, the number of tokens, the throughput and the duration are kept with the message
- **Stop on demand** — the user can interrupt a generation in progress, which cuts the request to the model
- **Automatic title** — the internal service can name the conversation itself
- **Feedback** — the thumbs up or down records the model, the question and the reply, only once per message

The repository also contains three **Python agents** (FastAPI) written by the team: a document search (RAG) over the company's knowledge base, an agent that translates questions into SQL, validating the query before running it, and another that translates them into SPARQL over a knowledge graph of the network. They query a model served by Ollama.

Since December 2025, Lyah also offers a **voice mode**. The browser records the audio, detects the end of the sentence by a silence of about 1.5 seconds, then sends it to the server, which passes it on to an external speech recognition, AI and speech synthesis service, then relays its stream continuously. The transcription and the reply appear in the conversation and are saved as call messages, the voice being played with an animated visualizer. A **wake word**, detected in the browser by an ONNX model, can start the conversation without touching the screen.

## Tech stack {#tech}

The server is in **Node.js** (ES modules) with **Express**, **ws** for the WebSocket, **pg** for **PostgreSQL**, multer for file uploads, luxon for dates and node-canvas to generate the avatars.
The interface uses no framework: native **HTML, CSS and JavaScript**, with marked for Markdown, DOMPurify to sanitize the output, highlight.js for code, the Web Audio API for voice and ONNX Runtime for the wake word.
The agents are in **Python** with FastAPI.
