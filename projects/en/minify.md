---
description: "A Node.js module to minify whatever you want."
longDescription: "Minimalist NPM module to minify JavaScript code from strings, local files or URLs. Works asynchronously."
---

## About {#about}

Here is my NPM module to minify any file.
It is built with Node.js and can be used from your terminal.

## Installation {#install}

To install the module, run the following command:

```bash
npm install @20syldev/minify.js
```

## Features {#features}

The module can compress JavaScript code from **three different sources**:

- **Strings**: minification of code passed as plain text
- **Local files**: reading and compressing JavaScript files
- **External URLs**: fetching and compressing scripts hosted online

**Available API:**

- `minify(input)`: minifies the code and returns a promise containing the minified code
- `minifyTo(input, outputFile)`: minifies and saves the result directly to a file

The module is fully asynchronous through promises, which guarantees optimal performance even with large files.
