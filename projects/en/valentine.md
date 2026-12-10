---
description: "Cybersecurity challenges for Valentine's Day."
longDescription: "Interactive game of 12 cybersecurity challenges of increasing difficulty. SQL injection, XSS, cryptography, networking and more. Built with Next.js 16, React 19, TypeScript and Tailwind CSS v4."
---

## About {#about}

Valentine, a.k.a. **Hack My Heart**, is an interactive cybersecurity challenge game created for Valentine's Day.
Test your knowledge through 12 challenges of increasing difficulty in a Cyber and Development theme!
The project is now archived: the game is still playable at [valentine.sylvain.sh](https://valentine.sylvain.sh) and the code can be browsed on GitHub.

## Features {#features}

The game offers a complete experience with many features:

- **12 challenges** in cybersecurity covering SQL injection, XSS, cryptography, networking and more
- **Progressive hint system** in three tiers depending on the number of attempts, the last one revealing the answer
- **Interactive animations**: falling hearts, typewriter effect, smooth transitions
- **Automatic saving** of progress with localStorage
- **Responsive design** with Tailwind CSS v4
- **Intuitive navigation** between challenges

## Challenges {#challenges}

The 12 challenges are split into 4 difficulty levels:

**Easy:**

1. SQL Injection — Basic SQL injection
2. HTTP Status — HTTP status codes
3. Git Commit — Git history

**Medium:**

4. XSS Escape — Cross-Site Scripting
5. Port HTTPS — Network ports
6. Firewall ACL — Firewall rules
7. Binary ASCII — Binary conversion
8. Hash Collision — Hash collisions

**Hard:**

9. SQL Bypass — Authentication bypass
10. Vigenère — Classical cryptography

**Expert:**

11. Subnet Mask — Network masks
12. Regex Email — Regular expressions

## Tech stack {#tech}

The project is built with a modern stack:

- **Next.js 16** — App Router, static export in production
- **React 19** — UI framework
- **TypeScript 5** — Static typing
- **Tailwind CSS v4** — CSS-first styling
- **Lucide React** — Icons

Each challenge has its own page (`/challenge/1` to `/challenge/12`), generated at build time, followed by a final page.
Progress is handled by a React context and restored from `localStorage` on load.
The site is deployed to GitHub Pages by a GitHub Actions workflow on every push to `master`.
