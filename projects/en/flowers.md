---
description: "Real-time data viewer for any JSON API."
longDescription: "Real-time data viewer built with Next.js 16, Tailwind CSS 4 and Radix UI. Automatic data type detection, advanced filtering, presets, side-by-side comparison, and all of it serverless."
---

## About {#about}

Flowers is a real-time data viewer for any JSON API.
Fully rewritten in Next.js for v1.0.0, it is available at [flowers.sylvain.sh](https://flowers.sylvain.sh) without needing an account.
All the data is stored locally in your browser.

## Features {#features}

Flowers is designed to be flexible and adaptable to your needs.

**Main capabilities:**

- **Automatic detection** of field types (status, HTTP method, URL, timestamp, duration, etc.)
- **Advanced filtering** by status codes, HTTP methods and free text search
- **Presets**: save and reload your API configurations
- **Real time**: automatic polling with a configurable interval
- **Side-by-side comparison** of two entries to see the differences
- **Import/Export** of your data to share or back it up
- **Internationalization**: interface available in French and English
- **Local storage**: no data is sent to an external server

**Technologies used:** TypeScript, Lucide Icons, Lenis (smooth scroll), next-themes, TanStack Virtual.

![The Flowers monitor: the entries of a demo API scroll through the timeline, with status, method and level badges detected automatically, filter chips, presets and statistics](/images/projects/flowers/monitor)

Clicking an entry opens its detail panel, where the recognized fields and nested objects are shown as a tree:

![With the Errors preset (4xx and 5xx), clicking an entry opens its detail panel: recognized fields and nested objects shown as a colored tree (demo data)](/images/projects/flowers/detail)

## How do you use it? {#usage}

Using it is simple and requires no sign-up:

1. Go to [flowers.sylvain.sh](https://flowers.sylvain.sh)
2. Add the URL of an API that returns JSON
3. Flowers automatically detects the data types and generates the display
4. Filter, compare and export your data as you need

You can connect several APIs at the same time and save your configurations as presets.

Comparing two entries shows line by line what changes, even inside nested objects:

![Comparing two entries shows line by line what changes, in red and green, including inside nested objects: here the same request succeeding, then failing (demo data)](/images/projects/flowers/compare)
