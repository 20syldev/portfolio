---
description: "A tic-tac-toe game, online or against the computer."
longDescription: "Multiplayer tic-tac-toe game, online, local or against an AI with 3 difficulty levels. Online games are stored through the API for 1 hour."
---

## About {#about}

On this site, you can play tic-tac-toe online against another player or against an AI.
You can join a game or host one to play online!

## Features {#features}

The game offers **three different modes**:

- **Online mode**: uses my API to store games for 1 hour, allowing quick sessions with a friend
- **Solo mode**: three difficulty levels available to play against the AI
- **Local multiplayer mode**: to play with several people on the same device

A code is generated for each online game, which you can share to play with a friend.
You can enter a username or become a spectator of a game in progress.

## A modern design {#design}

The site offers a light and a dark mode, which you can choose manually or enable automatically based on your device's preferences.
Animations have been added to make the experience more dynamic and enjoyable.
It follows my usual style, reusing some of my scripts.

## Fast gameplay {#speed}

The site is lightweight and loads fast, and local and AI games play with no waiting at all.
Online games go through my [API](https://api.sylvain.sh), which stores the data of each game for 1 hour; each browser re-reads the state of the game every two seconds.

## How do you play online? {#online}

To start an online game:

1. Click **Multijoueur en ligne** ("Online multiplayer") and choose a username
2. A unique **game code** is generated automatically
3. Share this code with your opponent so they can join
4. You can also join an existing game by entering its code
5. Spectators can also watch a game in progress without taking part

## The AI in solo mode {#ai}

Solo mode offers **three difficulty levels** to play against the computer:

- **Facile** ("Easy"): the AI plays randomly
- **Normal**: the AI plays the best move four times out of five, and a random move the rest of the time
- **Difficile** ("Hard"): the AI uses an optimal strategy, nearly unbeatable
