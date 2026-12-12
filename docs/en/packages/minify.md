---
title: "Minify.js"
description: "Minimalist Node.js module to minify JavaScript code from strings, files or URLs."
---

## Installation {#install}

### Via npm

```bash
npm install @20syldev/minify.js
```

### Import

```js
import { minify, minifyTo } from "@20syldev/minify.js";
```

## Usage {#usage}

### Minify a string

Pass JavaScript code directly as plain text:

```js
const result = await minify(`
    for (let i = 0; i < 10; i++) {
        console.log(i);
    }
`);
console.log(result);
// → "for(let i=0;i<10;i++){console.log(i);}"
```

### Minify a local file

Pass the relative or absolute path of a JavaScript file:

```js
const result = await minify("./app.js");
console.log(result);
```

### Minify from a URL

Pass the URL of a script hosted online:

```js
const result = await minify("https://example.com/script.js");
console.log(result);
```

### Minify and save to a file

The `minifyTo` function combines minification and writing to an output file:

```js
// From a local file
await minifyTo("./app.js", "app.min.js");

// From a URL
await minifyTo("https://example.com/script.js", "script.min.js");

// From a string
await minifyTo("const x = 1;", "output.min.js");
```

## Features {#features}

- **Three input sources** — strings, local files or external URLs
- **Direct writing** — save the result to a file with `minifyTo`
- **Asynchronous** — all operations return promises
- **Automatic detection** — the module automatically identifies the input type (string, file path or URL)
- **Zero dependencies** — no external dependency
- **Lightweight** — ~6 KB unpacked

## API {#api}

### `minify(input)`

Minifies JavaScript code and returns a promise containing the minified code.

| Parameter | Type     | Description                                                   |
| --------- | -------- | ------------------------------------------------------------- |
| `input`   | `string` | Raw JavaScript code, path to a local file, or URL of a script |

**Returns:** `Promise<string>` — the minified code

**Input type detection:**

- If `input` matches an existing file path → read from disk
- Otherwise, if `input` starts with `http://` or `https://` → treated as a URL
- Otherwise → treated as raw JavaScript code

```js
// All three cases are handled automatically
await minify("const x = 1;"); // string
await minify("./src/app.js"); // file
await minify("https://cdn.example.com/lib.js"); // URL
```

### `minifyTo(input, outputFile)`

Minifies JavaScript code and saves the result directly to a file.

| Parameter    | Type     | Description                                                   |
| ------------ | -------- | ------------------------------------------------------------- |
| `input`      | `string` | Raw JavaScript code, path to a local file, or URL of a script |
| `outputFile` | `string` | Output file path                                              |

**Returns:** `Promise<string>` — the minified code, once the file is written

```js
const code = await minifyTo("./src/app.js", "./dist/app.min.js");
```

The output folder must already exist: the module does not create it.

## Integration examples {#examples}

### Build script

```js
import { minifyTo } from "@20syldev/minify.js";

const files = ["./src/app.js", "./src/utils.js", "./src/main.js"];

for (const file of files) {
    const output = file.replace("./src/", "./dist/").replace(".js", ".min.js");
    await minifyTo(file, output);
    console.log(`✓ ${file} → ${output}`);
}
```

### On-the-fly minification in a server

```js
import http from "node:http";
import { minify } from "@20syldev/minify.js";

http.createServer(async (req, res) => {
    if (req.url === "/app.min.js") {
        const code = await minify("./src/app.js");
        res.writeHead(200, { "Content-Type": "application/javascript" });
        res.end(code);
    }
}).listen(3000);
```

## How it works {#internals}

The module removes block comments, `//` comments placed on their own line, as well as unnecessary spaces and line breaks to reduce the size of the JavaScript code. It relies on simple regular expression replacements, without parsing the syntax: strings are not protected, and a `//` comment at the end of a line is not removed (it then comments out the code that follows). All functions return promises.

For URLs, the module makes an HTTP request to fetch the script content before minifying it. For local files, it uses the Node.js file system (`fs`).

## Prerequisites {#prerequisites}

- Node.js with ESM module support
- No external dependency

## Troubleshooting {#troubleshooting}

### Module not found after installation

- Check that the package is properly installed: `npm ls @20syldev/minify.js`
- Make sure you use the ESM import syntax (`import` and not `require`)
- Check that `"type": "module"` is set in your `package.json`

### The result is an error message

- Calling `minify("")` or `minifyTo` without input or without an output file does not reject the promise: it resolves with a message starting with `[minify.js] Error:`
- Check that the arguments are not empty before the call

### Error when minifying a file

- Check that the file path is correct and that the file exists: a path that cannot be found is treated as raw JavaScript code
- Make sure the file is readable

### Broken minified code

- Strings are not protected: multiple spaces they contain are altered
- End every statement with a `;` and avoid `//` comments at the end of a line

### Error when minifying a URL

- Check that the URL is reachable and returns valid JavaScript
- A non-2xx status code rejects the promise with `HTTP status code: <code>`
- A network error (unknown host, connection refused) rejects the promise with the corresponding Node.js error
- Check your internet connection
