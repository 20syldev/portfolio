---
title: Managing Large Repositories
description: Git LFS, shallow clones, sparse-checkout, maintenance and history cleanup for large repositories.
---

## The problem with large repositories {#intro}

Git stores the entire history locally, which becomes a problem when:

- **Binary files** (images, videos, datasets): every version is stored in full
- **Long history**: thousands of commits slow down operations
- **Monorepos**: dozens of projects in a single repository make checkout slow

## Git LFS {#lfs}

Git LFS stores large files on a separate server and only keeps pointers in the repository.

```bash
# Install LFS
git lfs install

# Track certain file types
git lfs track "*.psd" "*.mp4" "*.zip"

# Check the generated .gitattributes
cat .gitattributes
# *.psd filter=lfs diff=lfs merge=lfs -text

# List the files tracked by LFS
git lfs ls-files
```

| Criterion       | Without LFS                  | With LFS                       |
| --------------- | ---------------------------- | ------------------------------ |
| Repository size | Grows with every version     | Stays light (pointers only)    |
| Clone           | Downloads the entire history | Pointers, then files on demand |
| Server required | No                           | Yes (GitHub, GitLab, etc.)     |

## Shallow clones {#shallow}

A shallow clone only fetches part of the history:

```bash
# Clone only the last 10 commits
git clone --depth 10 https://github.com/user/repo.git

# Clone a single branch, a single commit
git clone --single-branch --branch main --depth 1 repo.git

# Deepen the history later
git fetch --deepen 50

# Convert to a full clone
git fetch --unshallow
```

**Main use case**: CI/CD pipelines — a shallow clone speeds up checkout considerably.

> **Limitation**: you cannot push from a shallow clone without first running `--unshallow`.

## Sparse-checkout {#sparse}

```bash
# Enable sparse-checkout
git sparse-checkout init --cone

# Select the wanted directories
git sparse-checkout set src/frontend docs/

# List the selected paths
git sparse-checkout list

# Disable (fetch everything)
git sparse-checkout disable
```

## History cleanup {#cleanup}

`git filter-repo` (recommended) lets you remove files from the entire history:

```bash
# Install
pip install git-filter-repo

# Remove a file from the entire history
git filter-repo --path big-file.bin --invert-paths

# Remove a directory from the entire history
git filter-repo --path old-vendor/ --invert-paths
```

> **Warning**: this operation rewrites history. It requires a force push and all collaborators must re-clone the repository.

**BFG Repo Cleaner** is a simpler alternative for common cases.

## Maintenance {#maintenance}

```bash
# Enable scheduled maintenance (recommended)
git maintenance start

# Manual garbage collection
git gc

# Aggressive compression (slow, use rarely)
git gc --aggressive --prune=now

# Check the health of the repository
git fsck
```

`git maintenance start` sets up cron tasks for: **commit-graph**, **prefetch**, **loose-objects** and **incremental-repack**.

## Submodules vs subtrees {#submodules}

| Criterion  | Submodules                      | Subtrees                  |
| ---------- | ------------------------------- | ------------------------- |
| Complexity | More complex                    | Simpler                   |
| History    | Separate (pointer to a commit)  | Merged into the repo      |
| Clone      | Requires `--recurse-submodules` | Automatic                 |
| Update     | `git submodule update --remote` | `git subtree pull`        |
| Use case   | External dependencies           | Code shared between repos |

## Going further {#next}

- [Git internals](/en/help/git/internals) — understanding objects and packfiles
- [Advanced commands](/en/help/git/advanced) — cherry-pick, bisect, workflows
