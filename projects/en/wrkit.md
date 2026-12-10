---
description: "Discord bot born for the BTS SIO class, now a generic work bot being reworked."
longDescription: "Generic work Discord bot, hosted 24/7 and being reworked. Embed creation, event and message management, with a dynamic status. Built in TypeScript with Discord.js."
---

## About {#about}

WrkIT is a Discord bot designed for work: it automates a server's recurring tasks and simplifies its day-to-day management.
It is currently **being reworked** to become a generic bot, and new features will arrive over the versions.

For now, the bot is **private**: it cannot be invited to other servers, but the source code is available on GitHub for inspiration.

## Features {#features}

WrkIT is a Discord bot hosted 24/7 that brings together several useful commands to manage a server.

**Available commands:**

- `/embed`: create and customize embeds, sent to the channel of your choice
- `/clear`: delete messages in bulk or up to a specific message
- `/event-add`: create customizable server events
- `/event-edit`: edit existing events
- `/event-delete`: delete events

The bot also shows a **dynamic status** with the server's information in real time.

## Creation {#creation}

WrkIT was created to automate the repetitive tasks of a Discord server.
It was designed to be modular, which makes it easy to add new commands: the rework builds on this foundation.

The bot is built in **TypeScript** and uses the **Discord.js** library to communicate with the Discord API.
It is hosted on a dedicated server to guarantee constant availability.

```bash
npm run dev    # Run in development mode (tsx --watch)
npm run build  # Compile the TypeScript
npm start      # Run in production (dist/)
```
