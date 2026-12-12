---
title: Git Basics
description: An introduction to Git, its installation, configuration and core concepts — commits, HEAD, and the three areas.
---

## Introduction {#intro}

Git is a **distributed version control system** (DVCS) created in 2005 by Linus Torvalds for the development of the Linux kernel. It lets you track the history of changes in a project, collaborate efficiently and go back to any earlier state of the code.

> **New to Git?** Start with the [beginner guide](/en/help/git/start), which explains the concepts with simple analogies before diving into the technical details of this page.

### Why use Git?

- **Complete history**: Every change is recorded with its author, date and context
- **Parallel work**: Branches let you develop several features at the same time
- **Collaboration**: Several developers can work on the same project without getting in each other's way
- **Safety**: Every copy of the repository is a complete backup of the project
- **Performance**: Local operations are almost instantaneous

### Distributed vs centralized

| Aspect         | Centralized (SVN)            | Distributed (Git)                   |
| -------------- | ---------------------------- | ----------------------------------- |
| **Repository** | A single central server      | Every developer has a complete copy |
| **Connection** | Required for most operations | Only required for push/pull         |
| **Speed**      | Depends on the network       | Fast local operations               |
| **Backup**     | Single point of failure      | Every clone is a backup             |
| **Branches**   | Heavy and expensive          | Lightweight and fast                |

## Installation and configuration {#install}

### Installation

```bash
# Linux (Debian/Ubuntu)
sudo apt install git

# Linux (Fedora)
sudo dnf install git

# macOS (with Homebrew)
brew install git

# Windows: download from https://git-scm.com/install
# Or with winget
winget install Git.Git
```

Check the installation:

```bash
git --version
```

### Initial configuration

Git uses three configuration levels, from the most global to the most specific:

| Level      | File             | Scope                      |
| ---------- | ---------------- | -------------------------- |
| `--system` | `/etc/gitconfig` | All users of the machine   |
| `--global` | `~/.gitconfig`   | All of the user's projects |
| `--local`  | `.git/config`    | The current project only   |

> **Note**: The most specific level always wins.

```bash
# Identity (required)
git config --global user.name "Your Name"
git config --global user.email "you@email.com"

# Default editor
git config --global core.editor "code --wait"

# Default branch for new repositories
git config --global init.defaultBranch main

# Line ending handling
git config --global core.autocrlf input    # macOS/Linux
git config --global core.autocrlf true     # Windows

# Enable colors
git config --global color.ui auto
```

To check your configuration:

```bash
git config --list
git config user.name
```

## Core concepts {#concepts}

### The three areas of Git

Git organizes files into three main areas:

```
    Working Directory         Staging Area         Repository
   (Working directory)     (Preparation area)    (.git/ repository)
            |                       |                   |
            |        git add        |                   |
            |---------------------->|                   |
            |                       |    git commit     |
            |                       |------------------>|
            |                       |                   |
            |      git restore      |                   |
            |<----------------------|                   |
            |                                           |
            |      git restore --staged                 |
            |<------------------------------------------|
```

| Area                     | Description                       | Related commands                  |
| ------------------------ | --------------------------------- | --------------------------------- |
| **Working Directory**    | The files as you see them on disk | `git status`, `git diff`          |
| **Staging Area (Index)** | The changes ready to be committed | `git add`, `git restore --staged` |
| **Repository**           | The complete history of commits   | `git commit`, `git log`           |

**Why an intermediate area (staging area)?**

It lets you choose exactly which changes to include in a commit. For example, if you modified 5 files but only 2 are related to the same task, you can commit only those 2 files with `git add`.

### Commits and SHA-1

Each commit is identified by a unique 40-character **SHA-1 hash** (e.g. `a1b2c3d4e5f6...`). In practice, the first 7 characters are enough to identify a commit.

A commit contains:

- A **snapshot** of all the files in the project
- A reference to the **parent commit(s)**
- The **author** and the **committer** (with date)
- A **message** describing the change

```
commit a3f8c21
├── tree  (snapshot of all files)
├── parent  a1b2c3d  (previous commit)
├── author  "Your Name <email>" + date
└── message "MINOR: app: Add index page"
```

### HEAD and references

- **HEAD**: Pointer to the current commit (usually the active branch)
- **Branch**: Movable pointer to a commit, which moves forward automatically with each commit
- **Tag**: Fixed pointer to a specific commit (often a release version)

```
main:  A --- B --- C --- D
                         ▲
                        HEAD  (you are here)
```

When you make a commit, `HEAD` and the branch both move forward to the new commit.

```bash
# See where HEAD points
git log --oneline -1

# See all references
git show-ref
```

## Going further {#next}

- [Daily workflow](/en/help/git/workflow) — everyday commands, remote repositories and `.gitignore`
- [Branches and merging](/en/help/git/branches) — working on several features in parallel
- [Fixing mistakes](/en/help/git/corrections) — stash, undoing commits, tags
- [Advanced commands](/en/help/git/advanced) — cherry-pick, bisect, aliases and team workflows
