---
title: GitHub Flavored Markdown
description: GitHub-specific Markdown extensions — alerts, task lists, mentions, Mermaid diagrams and more.
---

## Introduction {#intro}

**GitHub Flavored Markdown** (GFM) is the Markdown variant used by GitHub. It extends the standard CommonMark syntax with features specific to the GitHub environment: visual alerts, task lists, issue references, diagrams, and more.

This guide only covers the **GFM extensions** — for the Markdown basics (headings, lists, links, code...), read the [standard Markdown guide](/en/help/markdown/guide) first.

### Where does GFM apply?

GFM is rendered automatically in:

- The `README.md`, `CONTRIBUTING.md` and other `.md` files of the repository
- **Issues**, **pull requests** and **discussions**
- Commit and review **comments**
- GitHub **wikis**
- **Releases** and their notes

## Alerts {#alerts}

Alerts (also called _callouts_ or _admonitions_) are colored blockquotes with an icon and a label. They let you highlight important information.

### Syntax

```md
> [!NOTE]
> Useful information to keep in mind, but not blocking.

> [!TIP]
> Practical advice to go further or work more efficiently.

> [!IMPORTANT]
> Critical information that must be read for things to work.

> [!WARNING]
> Warning: risk of error or unexpected behavior.

> [!CAUTION]
> Danger: potentially destructive or irreversible action.
```

### Rendering and colors

| Type           | Color  | Typical use                       |
| -------------- | ------ | --------------------------------- |
| `[!NOTE]`      | Blue   | Remarks, clarifications           |
| `[!TIP]`       | Green  | Tips, good practices              |
| `[!IMPORTANT]` | Purple | Prerequisites, critical points    |
| `[!WARNING]`   | Orange | Unexpected behaviors, precautions |
| `[!CAUTION]`   | Red    | Irreversible actions, high risks  |

### Multi-line content

```md
> [!NOTE]
> This alert can contain several lines.
>
> It also supports **Markdown** inside: lists, `code`, links, etc.
>
> - First point
> - Second point
```

> **Warning**: The `!` is mandatory — `> [NOTE]` will not be interpreted as an alert but as a regular blockquote.

## Task lists {#task-lists}

Task lists let you create checkboxes in issues, PRs and Markdown files.

```md
- [x] Completed task
- [ ] Task to do
- [ ] Another pending task
    - [x] Completed subtask
    - [ ] Subtask to do
```

In **issues and pull requests**, the boxes are interactive: you can check them directly in the GitHub interface. In the repository's `.md` files, they are simply displayed.

### Common use

```md
## Release checklist

- [x] Unit tests passed
- [x] Review approved
- [ ] Documentation updated
- [ ] Version tag created
- [ ] Deployed to production
```

## Strikethrough {#strikethrough}

GFM adds support for strikethrough text with two tildes on each side:

```md
~~This text is struck through~~

The price was ~~€50~~ now **€35**.
```

Useful to mark outdated information or removed items without erasing the text.

## Color models {#colors}

In **issues, pull requests and discussions**, GitHub shows an inline color preview when a color value is written between backticks. Three formats are supported:

```md
The main color is `#0969DA`.

In RGB: `rgb(9, 105, 218)`.

In HSL: `hsl(212, 92%, 45%)`.
```

| Format  | Example              |
| ------- | -------------------- |
| **HEX** | `#0969DA`            |
| **RGB** | `rgb(9, 105, 218)`   |
| **HSL** | `hsl(212, 92%, 45%)` |

> **Note**: The color preview only works in issues, PRs and discussions — not in the repository's `.md` files.

## Tables {#tables}

Tables are a GFM extension (not included in base CommonMark):

```md
| Name    | Type     | Required | Description       |
| ------- | -------- | :------: | ----------------- |
| `id`    | `string` |   Yes    | Unique identifier |
| `name`  | `string` |   Yes    | Display name      |
| `email` | `string` |    No    | Email address     |
```

GFM tables support column alignment with `:` in the separator row (`:---` left, `:---:` centered, `---:` right). For the full table syntax, see the [standard Markdown guide](/en/help/markdown/guide#tables).

## Autolinks {#autolinks}

GFM automatically turns valid URLs into clickable links, even without the `[text](url)` syntax:

```md
Visit https://github.com for more information.

Contact us at support@example.com.
```

These are recognized automatically: `http://`, `https://`, `ftp://`, `mailto:` and bare email addresses.

## Mentions {#mentions}

### Mention a user

```md
Thanks @octocat for your contribution!

CC @frontend-team
```

The mentioned user receives a notification and the link points to their GitHub profile.

### Mention a team

```md
Ping @organization/backend-team for review.
```

All team members receive a notification.

## Issue and PR references {#references}

GitHub automatically turns certain patterns into links to issues or pull requests:

### In the same repository

```md
See issue #42.
Fixed in PR #156.
Closes #78 (automatically closes the issue on merge)
```

### Automatic closing keywords

Used in the commit message or the description of a PR, these words automatically close the linked issue on merge:

```md
Fixes #42
Closes #42
Resolves #42
```

### To another repository

```md
See user/other-repo#42 for context.
```

### Commit references

```md
Commit abc1234 introduced this behavior.
```

A SHA hash of 7 characters or more is automatically turned into a link to the commit.

## Emoji {#emoji}

GitHub supports emoji shortcodes between colons:

```md
Great job! :tada: :rocket:

:warning: Watch out for this point.

:white_check_mark: Done
:x: Not supported
:construction: In progress
```

### Common emoji in documentation

| Shortcode            | Emoji | Use                     |
| -------------------- | ----- | ----------------------- |
| `:tada:`             | 🎉    | Celebration, release    |
| `:rocket:`           | 🚀    | Deployment, performance |
| `:bug:`              | 🐛    | Bug, fix                |
| `:warning:`          | ⚠️    | Warning                 |
| `:white_check_mark:` | ✅    | Validated, done         |
| `:x:`                | ❌    | Error, not supported    |
| `:construction:`     | 🚧    | In progress, WIP        |
| `:book:`             | 📖    | Documentation           |

> The full list is available on [emoji.gg](https://emoji.gg) or [emojipedia.org](https://emojipedia.org).

## Footnotes {#footnotes}

GFM supports footnotes to add references without cluttering the main text:

```md
Here is a claim with a source[^1], and another one[^source].

[^1]: Numbered reference — can be anywhere in the document.

[^source]: Footnotes can also have a text name.
```

The `[^...]` definitions are automatically moved to the bottom of the page when rendered, with a link back to the original anchor.

## Mermaid diagrams {#mermaid}

GitHub natively renders code blocks with the `mermaid` language as interactive SVG diagrams.

### Flowchart

````md
```mermaid
graph TD
    A[Start] --> B{Condition}
    B -->|Yes| C[Action A]
    B -->|No| D[Action B]
    C --> E[End]
    D --> E
```
````

### Sequence diagram

````md
```mermaid
sequenceDiagram
    Client->>Server: GET /api/data
    Server-->>Client: 200 OK + JSON
    Client->>Server: POST /api/save
    Server-->>Client: 201 Created
```
````

### Gantt diagram

````md
```mermaid
gantt
    title Project schedule
    dateFormat  YYYY-MM-DD
    section Phase 1
    Analysis      :done,    a1, 2024-01-01, 2024-01-07
    Design        :active,  a2, 2024-01-08, 7d
    section Phase 2
    Development   :         a3, after a2, 14d
    Testing       :         a4, after a3, 7d
```
````

Mermaid diagrams are only rendered on GitHub — in other environments (VS Code, etc.), a plugin or extension is needed.

## Collapsible sections {#collapsible}

GFM accepts the HTML `<details>` and `<summary>` tags to create collapsible sections:

````md
<details>
<summary>Click to see more details</summary>

The content here is hidden by default and revealed on click.

You can put regular **Markdown** in it:

- List
- Of points

```bash
echo "Even code"
```
````

</details>
```

### Open by default

```md
<details open>
<summary>Section visible by default</summary>

This content is displayed as soon as the page loads.

</details>
```

> **Note**: Leave a blank line after `<summary>...</summary>` so that the Markdown inside is interpreted correctly.

## Hidden comments {#comments}

HTML lets you hide content in the final rendering. The text between `<!--` and `-->` is only visible in the source:

```md
<!-- TODO: complete this section before the release -->

Here is the visible content of the page.

<!-- Internal note: this paragraph is temporary -->
```

Useful to:

- Leave **internal notes** without exposing them in the rendering
- **Temporarily disable** a block of content
- Add **TODOs** or reminders in an `.md` file

> The comment is invisible in the GitHub rendering but remains readable in the source — don't put sensitive information in it.

## Summary {#summary}

| Feature                  | Syntax                                        | Standard? |
| ------------------------ | --------------------------------------------- | :-------: |
| **Alerts**               | `> [!NOTE]`                                   | GFM only  |
| **Task lists**           | `- [x]` / `- [ ]`                             | GFM only  |
| **Strikethrough**        | `~~text~~`                                    | GFM only  |
| **Tables**               | `\| col \| col \|`                            | GFM only  |
| **Autolinks**            | Bare URL → automatic link                     | GFM only  |
| **Mentions**             | `@username`                                   |  GitHub   |
| **Issue references**     | `#42`, `Fixes #42`                            |  GitHub   |
| **Emoji shortcodes**     | `:tada:`                                      |  GitHub   |
| **Footnotes**            | `[^1]` + `[^1]: text`                         | GFM only  |
| **Mermaid**              | ` ```mermaid ` `                              |  GitHub   |
| **Collapsible sections** | `<details><summary>`                          |   HTML    |
| **Color models**         | `` `#rrggbb` ``, `` `rgb()` ``, `` `hsl()` `` |  GitHub   |
| **Hidden comments**      | `<!-- text -->`                               |   HTML    |
