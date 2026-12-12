---
title: Branches and Merging
description: Create and manage branches, merge with merge or rebase, resolve conflicts.
---

## Branches {#branches}

Branches are one of the most powerful features of Git. They let you work on isolated features without affecting the main branch.

> **Analogy**: A branch is like a parallel copy of your project where you can experiment freely. If it works, you merge it into the main project. If it fails, you delete the branch with no consequences at all.

### Branch diagram

```
main:      A---B---C-------G---H
                \         /
feature:         D---E---F
```

In this example, the `feature` branch was created from commit `B`, developed independently (`D`, `E`, `F`), then merged into `main` with commit `G`.

### Managing branches

```bash
# List local branches
git branch

# List all branches (local + remote)
git branch -a

# Create a new branch
git branch feature/login

# Create and switch to a new branch
git switch -c feature/login
# Old syntax (still works)
git checkout -b feature/login

# Switch to an existing branch
git switch main
git checkout main

# Rename a branch
git branch -m old-name new-name

# Delete a branch (merged)
git branch -d feature/login

# Delete a branch (not merged, force)
git branch -D feature/login
```

> **Note**: Prefer `git switch` over `git checkout` to change branches. `switch` is more explicit and avoids confusion with the other uses of `checkout`.

### Visualizing branches

```bash
# Branch tree with the latest commits
git log --oneline --graph --all

# Branches merged into the current branch
git branch --merged

# Branches not merged
git branch --no-merged
```

## Merging and resolving conflicts {#merge}

### Types of merge

#### Fast-forward

When the target branch has not diverged since the feature branch was created, Git simply moves the pointer forward — no merge commit is created:

```
# Before merge
main:      A---B
                \
feature:         C---D

# After merge (fast-forward)
main:      A---B---C---D
```

```bash
git switch main
git merge feature/login
```

#### Three-way merge

When both branches have diverged (main moved forward while you were working on feature), Git creates a dedicated merge commit:

```
# Before merge
main:      A---B---E
                \
feature:         C---D

# After merge (3-way)
main:      A---B---E---F
                \     /
feature:         C---D
```

```bash
git switch main
git merge feature/login
```

### Resolving a conflict

When Git cannot merge automatically (two people modified the same line), it reports a conflict:

```bash
$ git merge feature/login
Auto-merging src/app.tsx
CONFLICT (content): Merge conflict in src/app.tsx
Automatic merge failed; fix conflicts and then commit the result.
```

**Steps to resolve:**

1. **Identify the conflicting files**:

```bash
git status
```

2. **Open the file** and look for the conflict markers:

```
<<<<<<< HEAD
const title = "Home page";
=======
const title = "Dashboard";
>>>>>>> feature/login
```

- Everything between `<<<<<<< HEAD` and `=======` comes from **your branch** (the current branch)
- Everything between `=======` and `>>>>>>> feature/login` comes from **the branch being merged**

3. **Choose the version you want** (or combine both) and remove the markers

4. **Mark the conflict as resolved**:

```bash
git add src/app.tsx
```

5. **Finalize the merge**:

```bash
git commit
```

> **Tip**: Use a visual merge tool for complex conflicts:
>
> ```bash
> git mergetool
> ```

### Aborting a merge in progress

```bash
# Abort the merge before committing
git merge --abort
```

## Rebase {#rebase}

Rebase lets you **rewrite history** by moving a branch onto a new base. The result: a clean, linear history.

### Simple rebase

```bash
# Before rebase
main:      A---B---E
                \
feature:         C---D

# Command
git switch feature
git rebase main

# After rebase
main:      A---B---E
                    \
feature:             C'---D'
```

Commits `C` and `D` are **recreated** (new SHAs) on top of `E`. The history is linear, as if you had started your feature from the latest commit of main.

### Interactive rebase

Interactive rebase lets you edit, reorder, combine or delete commits:

```bash
# Edit the last 3 commits
git rebase -i HEAD~3
```

The editor displays:

```
pick abc1234 Add login form
pick def5678 Fix typo in login
pick ghi9012 Add validation

# Commands:
# p, pick = use commit
# r, reword = use commit, but edit the message
# e, edit = use commit, but stop for amending
# s, squash = meld into previous commit
# f, fixup = like squash, but discard this commit's log message
# d, drop = remove commit
```

**Common use cases:**

- `squash`: Combine several small "WIP" commits into a single clean commit
- `reword`: Fix a poorly written commit message
- `drop`: Delete a useless commit
- `edit`: Change the content of a commit

### Rebase vs Merge

| Aspect            | Merge                         | Rebase                       |
| ----------------- | ----------------------------- | ---------------------------- |
| **History**       | Preserves the real history    | Creates a linear history     |
| **Commits**       | Adds a merge commit           | Rewrites existing commits    |
| **Safety**        | Non-destructive               | Rewrites history             |
| **Readability**   | Branches visible in the graph | Clean, linear history        |
| **Collaboration** | Safe for shared branches      | Dangerous on shared branches |

> **Golden rule of rebase**: **Never** rebase a branch that is shared with other developers. Rewriting history creates conflicts for everyone who based their work on the old commits.

## Going further {#next}

- [Fixing mistakes](/en/help/git/corrections) — stash, undoing commits, tags
- [Advanced commands](/en/help/git/advanced) — cherry-pick, team workflows and aliases
