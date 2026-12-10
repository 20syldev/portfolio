---
description: "Public and private online chat application."
longDescription: "Real-time messaging application with public rooms and private conversations."
---

## About {#about}

This site lets you create temporary (1h) online chats through my [API](https://api.sylvain.sh).
You can share your key and anyone will be able to join the chat whenever they want.

This project is **archived**: it calls version 3 of the API, which is no longer served, so creating a chat no longer works. The code is still available on [GitHub](https://github.com/20syldev/chat).

## Features {#features}

The chat works with my [API](https://api.sylvain.sh), which lets you create a new chat with any key.
You can share your key and anyone will be able to join the chat as long as they have it. The chat is temporary and closes automatically after 1h.

The tokens used to secure the exchanges are generated directly through the API.
You just need to create a new chat with a token of your choice, or generate one automatically.

## Security and privacy {#security}

The data is only accessible for one hour, which means that even if someone obtains your key, they will not be able to access your data after it expires.
No data is kept beyond that period: the messages are automatically deleted.

At that point, use a new key, share it and start a new chat. It's simple and secure.
This ephemeral approach guarantees the privacy of your exchanges without requiring you to create an account.
