---
title: Markdown guide
description: A complete reference of the standard Markdown syntax for writing structured, readable content.
---

## Introduction {#intro}

**Markdown** is a lightweight markup language designed to be readable as plain text and convertible to HTML. Created by John Gruber in 2004, it has become the de facto standard for documentation, READMEs, blogs and wikis.

### Why use Markdown?

- **Readable as plain text**: A `.md` file is understandable even without rendering
- **Universal**: Supported by GitHub, GitLab, VS Code, Notion, and hundreds of other tools
- **Quick to write**: No HTML tags to open and close
- **Portable**: A simple text file, compatible with any editor — and embeddable in a React app or a documentation site with tools like [React Markdown or VitePress](/en/help/frameworks/markdown)
- **Version-controllable**: Perfectly suited to Git (readable diffs, no binary files)

### Variants and standards

There are several Markdown variants. This guide covers **CommonMark**, which is the most widely adopted specification. For GitHub-specific extensions (alerts, mentions, diagrams...), see the [GitHub Flavored Markdown guide](/en/help/markdown/github).

## Headings {#headings}

Headings are created with the `#` character. The more `#` there are, the lower the level.

```md
# Heading level 1 (H1)

## Heading level 2 (H2)

### Heading level 3 (H3)

#### Heading level 4 (H4)

##### Heading level 5 (H5)

###### Heading level 6 (H6)
```

> **Convention**: Use a single H1 per document (the main title). H2s structure the main sections, H3s the subsections.

### Alternative syntax for H1 and H2

```md
# Heading level 1

## Heading level 2
```

This syntax (Setext style) is less common but valid.

## Text formatting {#text}

### Bold, italic, inline code

| Rendering         | Syntax              | Alternative syntax  |
| ----------------- | ------------------- | ------------------- |
| **bold**          | `**bold**`          | `__bold__`          |
| _italic_          | `_italic_`          | `*italic*`          |
| **_bold italic_** | `**_bold italic_**` | `***bold italic***` |
| `inline code`     | `` `inline code` `` | —                   |

### Examples

```md
This word is in **bold**, that one in _italic_, and `this` is code.

You can also combine them: **_bold and italic text_**.
```

### Line breaks

In standard Markdown, a single line break in the source does **not** create a visible line break. To force a line break:

- End the line with **two spaces** then press Enter
- Or use a **blank line** to create a new paragraph (recommended method)

```md
First line
Second line (break forced by two spaces)

New paragraph (blank line)
```

## Lists {#lists}

### Unordered list

Use `-`, `*` or `+` as the marker (be consistent within a single file):

```md
- First item
- Second item
- Third item
```

### Ordered list

The numbers don't need to be in order — the first number is what counts:

```md
1. First item
2. Second item
3. Third item
```

```md
1. First item
1. Second item ← the parser numbers automatically
1. Third item
```

### Nested lists

Indent with **4 spaces** (or 2 depending on the parser) to create a sublevel:

```md
- Fruits
    - Apple
    - Banana
        - Yellow banana
        - Plantain
- Vegetables
    - Carrot
    - Leek
```

### Mixing types

```md
1. Install the dependencies
2. Configure the project
    - Copy `.env.example` to `.env`
    - Fill in the environment variables
3. Start the server
```

## Links {#links}

### Inline link

```md
[Link text](https://example.com)
[Link text](https://example.com "Hover title")
```

### Link to a section (anchor)

```md
[Go to lists](#lists)
[See the introduction](#intro)
```

### Reference link

Useful to avoid cluttering the text with long URLs:

```md
Check [the documentation][doc] or [the repository][repo].

[doc]: https://docs.example.com "Official documentation"
[repo]: https://github.com/user/repo
```

### Automatic link

URLs between angle brackets become clickable links:

```md
<https://example.com>
<contact@example.com>
```

## Images {#images}

The syntax is identical to links, with a `!` at the start:

```md
![Alt text](https://example.com/image.png)
![Logo](./images/logo.png "Hover title")
```

The alternative text (`alt`) is displayed if the image fails to load and is read by screen readers — always fill it in.

### Image with a link

Combine both syntaxes to make an image clickable:

```md
[![Alt text](image.png)](https://example.com)
```

## Code {#code}

### Inline code

Wrap it in one or more backticks:

```md
The `git status` command shows the state of the repository.
For code containing a backtick: `` `code` ``
```

### Code blocks

Wrap it in three backticks and specify the language for syntax highlighting:

````md
```javascript
function greet(name) {
    return `Hello, ${name}!`;
}
```

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

```json
{
    "name": "my-project",
    "version": "1.0.0"
}
```
````

### Indentation (alternative method)

Indenting with 4 spaces creates a code block, but the backtick method is preferred:

```md
    // This code is indented by 4 spaces
    console.log("Hello World");
```

## Blockquotes {#blockquotes}

```md
> This is a quote.

> **Note**: You can put Markdown **inside** a blockquote.

> First line of the quote.
> Second line of the same quote.
```

### Nested blockquotes

```md
> Level 1
>
> > Level 2 (nested)
> >
> > > Level 3
```

### Common use for callouts

```md
> **Tip**: Enable dark mode to reduce eye strain.

> **Warning**: This operation is irreversible.
```

> For colored alerts with icons on GitHub, see the [GitHub Flavored Markdown guide](/en/help/markdown/github#alerts).

## Tables {#tables}

Tables use `|` to separate columns and `-` for the header row:

```md
| Column 1 | Column 2 | Column 3 |
| -------- | -------- | -------- |
| Cell     | Cell     | Cell     |
| Data     | Data     | Data     |
```

### Column alignment

The colons `:` in the separator row control the alignment:

```md
| Left | Center | Right |
| :--- | :----: | ----: |
| Text |  Text  |  Text |
| 1    |   2    |     3 |
```

### Tips for tables

- The `|` at the edges are optional but recommended for readability
- Columns don't need to be perfectly aligned in the source
- Any inline Markdown (bold, italic, code, links) works in the cells

## Horizontal rules {#rules}

Three or more identical characters on a line by themselves (with optional spaces):

```md
---
---

---
```

> **Tip**: Prefer `---` to avoid confusion with the YAML frontmatter (which also uses `---`) and lists (`-`).

## Escaping {#escaping}

To display a Markdown character literally, precede it with a backslash `\`:

```md
\*not italic\*
\# not a heading
\[not a link\]
\`not code\`
```

Characters that need escaping:

| Character | Description      |
| --------- | ---------------- |
| `\`       | Backslash        |
| `` ` ``   | Backtick         |
| `*`       | Asterisk         |
| `_`       | Underscore       |
| `{}`      | Curly braces     |
| `[]`      | Square brackets  |
| `()`      | Parentheses      |
| `#`       | Hash             |
| `+`       | Plus             |
| `-`       | Hyphen           |
| `.`       | Period           |
| `!`       | Exclamation mark |

## Raw HTML {#html}

Most Markdown parsers accept raw HTML directly in the file:

```md
Normal text, then <strong>raw HTML</strong>, then back to Markdown.

<div class="alert">
  This HTML block is rendered as is.
</div>

Rest of the content in **Markdown**.
```

> **Warning**: For security reasons, some parsers (including GitHub) filter or escape raw HTML. Don't overuse it — if you need a lot of HTML, reconsider your approach.

## Summary {#summary}

| Element         | Syntax              |
| --------------- | ------------------- |
| **H1 heading**  | `# Heading`         |
| **H2 heading**  | `## Heading`        |
| **Bold**        | `**text**`          |
| **Italic**      | `_text_`            |
| **Inline code** | `` `code` ``        |
| **Link**        | `[text](url)`       |
| **Image**       | `![alt](url)`       |
| **`-` list**    | `- item`            |
| **`1.` list**   | `1. item`           |
| **Blockquote**  | `> text`            |
| **Code block**  | ` ```lang ... ``` ` |
| **Table**       | `\| col \| col \|`  |
| **Rule**        | `---`               |
| **Escaping**    | `\*`                |
