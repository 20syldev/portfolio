---
title: Git Internals
description: How Git works under the hood — blob, tree, commit and tag objects, the structure of the .git folder, plumbing commands.
---

## Plumbing vs porcelain {#plumbing}

- **Porcelain**: the user commands (`add`, `commit`, `push`, `log`...) — designed to be simple
- **Plumbing**: the low-level commands (`hash-object`, `cat-file`, `ls-tree`, `rev-parse`...) — used internally by the porcelain commands

Understanding plumbing helps you debug complex situations and understand what Git does under the hood.

## The four object types {#objects}

Everything in Git relies on four object types, identified by a SHA-1 hash:

| Object     | Description         | Content                                     |
| ---------- | ------------------- | ------------------------------------------- |
| **blob**   | Contents of a file  | Raw data (without the file name)            |
| **tree**   | Directory           | List of blobs and subtrees with their names |
| **commit** | Snapshot + metadata | Pointer to a tree, author, date, message    |
| **tag**    | Annotated tag       | Pointer to a commit, name, message, author  |

### Relationships between objects

```
commit  ──>  tree  ──>  blob (README.md)
  │            │
  │            └──>  tree (src/)  ──>  blob (index.ts)
  │
  └──>  parent commit
```

## Exploring objects {#explore}

Plumbing commands let you inspect objects directly:

```bash
# Show the type of an object
git cat-file -t HEAD

# Show the contents of a commit
git cat-file -p HEAD

# Show the contents of the root tree
git cat-file -p HEAD^{tree}

# Hash a file manually
echo "Hello" | git hash-object --stdin

# List the entries of a tree
git ls-tree HEAD

# List recursively (subdirectories included)
git ls-tree -r HEAD
```

## Structure of .git/ {#dot-git}

```
.git/
├── HEAD            # Reference to the current branch
├── config          # Repository configuration
├── objects/        # All Git objects (blobs, trees, commits)
│   ├── pack/       # Objects compressed into packfiles
│   └── info/
├── refs/           # Branch and tag pointers
│   ├── heads/      # Local branches
│   ├── tags/       # Tags
│   └── remotes/    # Remote-tracking branches
├── hooks/          # Git hook scripts
├── index           # Staging area (binary)
└── logs/           # Reflog data
```

## Refs and HEAD {#refs}

- **Refs**: plain text files containing a SHA-1 hash
- **HEAD**: symbolic ref pointing to a branch — `ref: refs/heads/main`
- **Detached HEAD**: HEAD points directly to a commit hash
- **Reflog**: history of all the positions of HEAD and the branches

```bash
# See the value of HEAD
cat .git/HEAD

# See what a branch points to
cat .git/refs/heads/main

# Browse the reflog
git reflog
```

## Packfiles and compression {#packfiles}

- **Loose objects**: one file per object in `objects/` (initial format)
- **Packfiles**: objects grouped together and delta-compressed (after `git gc`) — they store the differences between similar objects

```bash
# Inspect the packfiles
git verify-pack -v .git/objects/pack/*.idx

# See the repository statistics
git count-objects -vH
```

## Garbage collection {#gc}

```bash
# Run the garbage collector
git gc

# Aggressive compression (slow, use rarely)
git gc --aggressive --prune=now

# Delete unreachable objects immediately
git prune

# Check the integrity of the repository
git fsck
```

The reflog protects recent objects for **90 days** by default, even if no branch references them anymore.

## Going further {#next}

- [Fixing mistakes](/en/help/git/corrections) — recover lost objects with the reflog
- [Advanced commands](/en/help/git/advanced) — cherry-pick, bisect, aliases
- [Large repositories](/en/help/git/large) — LFS, shallow clone, maintenance
