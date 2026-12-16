---
description: "Discord bot that generates random Nitro codes."
longDescription: "Discord bot generating random Nitro codes with a tier-based role system and VIP status detection. Built with Discord.js."
---

## About {#about}

NitroGen is a Discord bot that generates random Nitro codes from a string of random characters.
The bot works on a luck system to get free Nitro codes.
The generated codes follow the official Discord Nitro format, with a string of random alphanumeric characters.

This project is **archived**: the code is still available on [GitHub](https://github.com/20syldev/NitroGen).

## Features {#features}

The bot includes a role system with different cooldown levels:

- **Tier 1**: 60 seconds between generations
- **Tier 2**: 30 seconds between generations
- **Tier 3**: 10 seconds between generations

The bot also detects custom Discord statuses and can assign a VIP role to users who have a specific status.

## Tech {#tech}

The bot is built in JavaScript with the **Discord.js** library to interact with the Discord API.
To test the bot locally, just run `npm run build` after setting up the Discord token.
