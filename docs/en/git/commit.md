---
title: Commit Style Guide
description: Conventions and best practices for writing clear, structured commit messages.
---

## Introduction {#intro}

A good commit message lets you quickly understand **why** a change was made, **what kind of change** it is, and **what its potential impact** on the project is. This guide presents a structured naming convention for your commits.

### Why follow a commit style?

- **Readable history**: Makes it easier to understand changes over time
- **Efficient code review**: Reviewers quickly understand the intent
- **Changelog generation**: Lets you automate the creation of release notes
- **Easier searching**: Finding a specific change becomes simple
- **Better collaboration**: The whole team speaks the same language

## Structure of a commit message {#structure}

A commit message follows this structure:

```
TYPE/IMPORTANCE: scope: Short description

Optional detailed description explaining the why and the context of the change.
```

### Short format (recommended for small changes)

```
TYPE/IMPORTANCE: scope: Description
```

**Example:**

```
FEATURE/MINOR: auth: Add password strength indicator
```

### Format with implicit importance (if MEDIUM)

When the importance is **MEDIUM**, you can omit it:

```
TYPE: scope: Description
```

**Example:**

```
BUG: login: Fix redirect after authentication
```

## The three main criteria {#criteria}

Every commit must state three essential pieces of information:

### 1. Type (Nature of the change) {#type}

The type describes the **nature** of the change made.

| Type        | Description           | When to use it                                                    |
| ----------- | --------------------- | ----------------------------------------------------------------- |
| **FEATURE** | New feature or change | Adding code that brings something new                             |
| **BUG**     | Bug fix               | Resolving incorrect behavior                                      |
| **CLEANUP** | Code cleanup          | Removing dead code, warnings, reformatting (no functional impact) |
| **DOC**     | Documentation         | Changes to the README, comments, guides, etc.                     |
| **REORG**   | Code reorganization   | Moving blocks of code, structural refactoring                     |
| **BUILD**   | Build system          | Changes related to the build, dependencies, configuration         |
| **OPTIM**   | Optimization          | Performance improvement without changing functionality            |
| **RELEASE** | Version release       | Release tag, version change                                       |
| **LICENSE** | License               | License changes (important for distributions)                     |
| **REGTEST** | Regression tests      | Adding or updating tests                                          |
| **WIP**     | Work in progress      | Temporary commit (avoid on main/master)                           |

### 2. Importance (Impact and risk) {#importance}

The importance reflects the **risk** or **impact** of the change.

| Importance   | Meaning                        | Examples                                  |
| ------------ | ------------------------------ | ----------------------------------------- |
| **MINOR**    | Minimal impact, very low risk  | Typo, adding a log, small optimization    |
| **MEDIUM**   | Moderate impact, standard risk | Ordinary bug fix, simple feature          |
| **MAJOR**    | Significant impact, high risk  | Major refactoring, architecture change    |
| **CRITICAL** | Critical impact, urgent        | Security flaw, blocking bug in production |

> **Note**: **MEDIUM** is the default level. If you do not specify the importance, it is assumed to be MEDIUM.

### 3. Scope (Reach of the change) {#scope}

The scope indicates **which part** of the project is affected.

**Examples of scopes:**

- `auth`: Authentication
- `ui`: User interface
- `api`: Backend API
- `db`: Database
- `config`: Configuration
- `docs`: Documentation
- `tests`: Tests
- `build`: Build system
- `ci`: Continuous integration
- `deps`: Dependencies

> **Tip**: Adapt the scopes to your project. Use short, consistent names.

## Examples of commit messages {#examples}

### Good practices

```bash
# Simple feature
FEATURE/MINOR: navbar: Add dark mode toggle button

# Critical bug
BUG/CRITICAL: auth: Fix SQL injection vulnerability in login

# Major optimization
OPTIM/MAJOR: database: Implement query caching with Redis

# Documentation
DOC/MINOR: readme: Update installation instructions

# Cleanup
CLEANUP/MINOR: utils: Remove unused helper functions

# Major reorganization
REORG/MAJOR: components: Restructure folder hierarchy

# Build
BUILD/MINOR: deps: Update React to v18.2.0

# Test
REGTEST/MINOR: auth: Add integration tests for password reset

# Short format (implicit MEDIUM)
BUG: api: Fix null pointer in user endpoint
FEATURE: dashboard: Add analytics widget
```

### Bad practices

```bash
# Too vague
fix bug

# No type/importance
updated files

# Title too long
FEATURE/MINOR: auth: Add a new authentication system with JWT tokens, refresh tokens, password reset, email verification, and two-factor authentication

# Inconsistent capitalization
feature/MINOR: Auth: Add Login

# Useless description
CLEANUP/MINOR: cleanup: Cleaned up some code

# Message in French while the code is in English
FEATURE/MINOR: ajout de la page de contact
```

## Detailed format with a body {#format}

For complex changes, add a detailed description after a blank line:

```
FEATURE/MAJOR: api: Implement GraphQL endpoint

This commit introduces a GraphQL API alongside the existing REST API.
The GraphQL endpoint provides more flexible data fetching and reduces
the number of requests needed for complex queries.

Changes:
- Add Apollo Server integration
- Create GraphQL schema for User and Post types
- Implement resolvers for queries and mutations
- Add authentication middleware for GraphQL

Breaking change: The /api/v1/posts endpoint now returns different
date format. Update client code accordingly.
```

### Anatomy of a detailed message

1. **Title line** (max 72 characters): `TYPE/IMPORTANCE: scope: Description`
2. **Blank line** (required)
3. **Body** (optional): Detailed explanation of the "why" and the context
4. **Footer** (optional): References to issues, breaking changes, etc.

## Special cases {#special}

### Multiple scopes

If several areas are affected, separate them with a comma or use a more general scope:

```bash
# Option 1: Separate with a comma
FEATURE/MINOR: auth,api: Add OAuth2 authentication

# Option 2: More general scope
FEATURE/MINOR: backend: Add OAuth2 authentication
```

### Breaking changes

For changes that break compatibility, add `BREAKING CHANGE:` in the footer:

```
FEATURE/MAJOR: api: Change response format to JSON:API spec

BREAKING CHANGE: All API endpoints now return data following the
JSON:API specification. Client code must be updated to handle the
new response structure.
```

### References to issues

Add the references at the end of the message:

```
BUG/MAJOR: checkout: Fix payment processing timeout

The payment gateway timeout was set to 5s, causing failures
during high traffic. Increased to 30s and added retry logic.

Fixes #123
Related to #456
```

### Merge commits

For merges, use a simple format:

```bash
# Feature branch merge
MERGE: feature/user-dashboard into main

# Bugfix merge
MERGE: hotfix/critical-bug into main
```

## Recommended workflow {#workflow}

### Before committing

1. **Review your changes**: `git diff`
2. **Group logically**: One commit = one idea/feature
3. **Test**: Make sure the code works

### Writing the message

1. **Determine the TYPE**: What is the nature of the change?
2. **Assess the IMPORTANCE**: What is the risk/impact?
3. **Identify the SCOPE**: Which part is affected?
4. **Write a clear description**: What does this commit do?

### Example git commands

```bash
# Simple commit
git commit -m "FEATURE/MINOR: auth: Add password strength indicator"

# Commit with a detailed description
git commit -m "FEATURE/MAJOR: api: Implement GraphQL endpoint" -m "This commit introduces a GraphQL API alongside the existing REST API..."

# Or use an editor to write a longer message
git commit
```

## Additional tips {#tips}

### Language

- **Be consistent**: Pick one language and use it for the whole project
- **Prefer English** for open-source projects
- **Use the imperative**: "Add" not "Added", "Fix" not "Fixed"
    - `Add authentication`
    - `Added authentication`

### Title length

- **Maximum 72 characters** for the title
- If it is too long, move the details into the body
- Be concise but precise

### Atomicity

- **One commit = one logical change**
- Do not mix several features in one commit
- Split large changes into several commits

### Frequency

- **Commit often** but not too often
- Each commit must make sense on its own
- Avoid "WIP" commits on the main branches

## Tools and automation {#tools}

### Git hooks

Use git hooks to validate the commit format:

```bash
# .git/hooks/commit-msg
#!/bin/bash

commit_msg=$(cat "$1")
pattern="^(FEATURE|BUG|CLEANUP|DOC|REORG|BUILD|OPTIM|RELEASE|LICENSE|REGTEST|WIP)(/(MINOR|MEDIUM|MAJOR|CRITICAL))?: [a-z-]+: .+"

if ! echo "$commit_msg" | grep -qE "$pattern"; then
    echo "Invalid commit format!"
    echo "Expected format: TYPE/IMPORTANCE: scope: Description"
    echo "Example: FEATURE/MINOR: auth: Add login button"
    exit 1
fi
```

### Commitizen / Conventional Commits

For JavaScript/TypeScript projects, use:

- **Commitizen**: Interactive interface for creating commits
- **Conventional Commits**: A similar, widely adopted standard

### Automatic changelog

With well-formatted commits, generate a changelog automatically:

```bash
# With conventional-changelog (npm)
npm install -g conventional-changelog-cli
conventional-changelog -p angular -i CHANGELOG.md -s
```

## Summary {#summary}

### Standard format

```
TYPE/IMPORTANCE: scope: Short description
```

### Components

| Component       | Required               | Examples                                 |
| --------------- | ---------------------- | ---------------------------------------- |
| **TYPE**        | Yes                    | FEATURE, BUG, DOC, CLEANUP, etc.         |
| **IMPORTANCE**  | No (MEDIUM by default) | MINOR, MEDIUM, MAJOR, CRITICAL           |
| **scope**       | Yes                    | auth, ui, api, docs, etc.                |
| **Description** | Yes                    | Add login button, Fix null pointer, etc. |

### Checklist before committing

- [ ] &nbsp; The TYPE accurately describes the nature of the change
- [ ] &nbsp; The IMPORTANCE reflects the risk/impact
- [ ] &nbsp; The scope is precise and short
- [ ] &nbsp; The description is clear and concise (imperative)
- [ ] &nbsp; The title is under 72 characters
- [ ] &nbsp; The code has been tested
- [ ] &nbsp; The changes are logically grouped

## Examples by project type {#projects}

### Frontend web project

```bash
FEATURE/MINOR: button: Add loading state animation
BUG/MAJOR: form: Fix validation not triggering on blur
OPTIM/MINOR: images: Lazy load hero section images
CLEANUP/MINOR: css: Remove unused utility classes
DOC/MINOR: readme: Add deployment instructions
```

### Backend API project

```bash
FEATURE/MAJOR: auth: Implement JWT authentication
BUG/CRITICAL: api: Fix race condition in user creation
OPTIM/MAJOR: db: Add indexes on frequently queried columns
REGTEST/MINOR: users: Add integration tests for CRUD operations
BUILD/MINOR: docker: Update base image to Node 20
```

### Library/package project

```bash
FEATURE/MAJOR: api: Add support for async callbacks
BUG/MINOR: parser: Handle edge case with empty strings
DOC/MAJOR: readme: Complete API documentation
RELEASE/MAJOR: version: Bump to v2.0.0
LICENSE/MAJOR: license: Update to MIT license
```

By following this guide, your commit messages will be much clearer and more consistent! To master the commands that go with these commits, check out the guides: [Daily workflow](/en/help/git/workflow), [Branches and merging](/en/help/git/branches), [Fixing mistakes](/en/help/git/corrections).
