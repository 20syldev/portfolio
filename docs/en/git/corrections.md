---
title: Fixing Mistakes
description: Set work aside with the stash, undo commits, and version your releases with tags.
---

## The stash {#stash}

The stash lets you **temporarily set aside** work in progress so you can work on something else, without having to create a commit.

> **Analogy**: The stash is a drawer. You quickly put away your work in progress, deal with something urgent, then reopen the drawer and pick up where you left off.

### Basic commands

```bash
# Save the current changes
git stash

# Save with a descriptive message
git stash push -m "WIP: login form validation"

# Include untracked files
git stash push -u -m "WIP: new config files"

# List the stashes
git stash list
# stash@{0}: On feature/login: WIP: login form validation
# stash@{1}: On main: WIP: refactoring utils

# Restore the latest stash (and remove it from the list)
git stash pop

# Restore a specific stash (without removing it)
git stash apply stash@{1}

# See the contents of a stash
git stash show -p stash@{0}

# Delete a stash
git stash drop stash@{0}

# Delete all stashes
git stash clear
```

### Use cases

- **Urgent branch switch**: You are working on a feature, but a critical bug comes in
- **Pull without conflicts**: Stash your changes before a pull, then reapply them
- **Experimentation**: Save the current state before trying a different approach

```bash
# Typical scenario: urgent bug during a feature
git stash push -m "WIP: feature in progress"
git switch main
# ... fix the bug, commit ...
git switch feature/login
git stash pop
```

## Undoing changes {#undo}

Git offers several commands to go back in time, each suited to a different case.

### Comparison table

| Command                | Scope             | Rewrites history | Usage                                           |
| ---------------------- | ----------------- | ---------------- | ----------------------------------------------- |
| `git restore`          | Working directory | No               | Discard uncommitted changes                     |
| `git restore --staged` | Staging area      | No               | Unstage files                                   |
| `git revert`           | Commit            | No (new commit)  | Undo a published commit                         |
| `git reset --soft`     | HEAD              | Yes              | Undo the last commit, keep the changes staged   |
| `git reset --mixed`    | HEAD + Index      | Yes              | Undo the last commit, keep the changes unstaged |
| `git reset --hard`     | Everything        | Yes              | Delete everything, go back to a previous state  |
| `git clean`            | Untracked files   | No               | Delete untracked files                          |

**Simple rule**:

- **Uncommitted** changes → `git restore`
- Commit **not pushed yet** → `git reset`
- Commit **already pushed to GitHub** → `git revert` (creates a new commit that undoes it)

### Undoing local changes

```bash
# Discard the changes of a file (unstaged)
git restore file.txt

# Discard all unstaged changes
git restore .

# Unstage a file (remove it from the staging area)
git restore --staged file.txt
```

### Undoing a commit

```bash
# Create a new commit that undoes the specified commit (safe for shared branches)
git revert abc1234

# Undo the last commit (keep the changes staged)
git reset --soft HEAD~1

# Undo the last commit (keep the changes unstaged)
git reset --mixed HEAD~1

# Undo the last commit (delete the changes)
git reset --hard HEAD~1
```

> **Warning**: `git reset --hard` permanently deletes uncommitted changes. Use it with caution. Prefer `git revert` for commits that have already been pushed, because it does not rewrite history.

### Cleaning untracked files

```bash
# See what would be deleted (dry run)
git clean -n

# Delete untracked files
git clean -f

# Delete untracked files and folders
git clean -fd

# Also delete files ignored by .gitignore
git clean -fdx
```

## Tags and versioning {#tags}

Tags let you mark specific points in the history, typically for release versions.

> **Analogy**: A tag is like a sticky note on a specific commit. Unlike a branch, which moves forward with every commit, the tag stays fixed on that commit forever.

### Types of tags

| Type            | Content                                 | Usage             |
| --------------- | --------------------------------------- | ----------------- |
| **Lightweight** | Simple pointer to a commit              | Temporary marking |
| **Annotated**   | Full Git object (author, date, message) | Official releases |

```bash
# Create a lightweight tag
git tag v1.0.0

# Create an annotated tag (recommended for releases)
git tag -a v1.0.0 -m "Release version 1.0.0"

# Tag a past commit
git tag -a v0.9.0 -m "Release v0.9.0" abc1234

# List the tags
git tag
git tag -l "v1.*"

# See the details of a tag
git show v1.0.0

# Push a tag to the remote
git push origin v1.0.0

# Push all tags
git push origin --tags

# Delete a local tag
git tag -d v1.0.0

# Delete a remote tag
git push origin --delete v1.0.0
```

### Semantic versioning (SemVer)

The **SemVer** standard follows the `MAJOR.MINOR.PATCH` format:

| Component | Increment                             | Example           |
| --------- | ------------------------------------- | ----------------- |
| **MAJOR** | Incompatible change (breaking change) | `1.0.0` → `2.0.0` |
| **MINOR** | New backward-compatible feature       | `1.0.0` → `1.1.0` |
| **PATCH** | Backward-compatible bug fix           | `1.0.0` → `1.0.1` |

> **Tip**: Combine Git tags with semantic versioning for clear release tracking.

## Going further {#next}

- [Advanced commands](/en/help/git/advanced) — cherry-pick, bisect, aliases and team workflows
- [Commit style guide](/en/help/git/commit) — conventions for structured commit messages
