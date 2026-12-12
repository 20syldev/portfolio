---
title: Advanced Commands
description: Team workflows, cherry-pick, bisect, aliases, and solutions to common problems.
---

## Git workflows {#workflows}

A Git workflow defines how a team uses branches to organize development.

### Git Flow

The most structured workflow, suited to projects with planned release cycles.

**Branches:**

- `main`: Production code
- `develop`: Integration branch
- `feature/*`: New features
- `release/*`: Release preparation
- `hotfix/*`: Urgent production fixes

```
main:       A-----------G-----------M
             \         / \         /
develop:      B---C---F   H---I---L
               \     /     \     /
feature:        D---E       J---K
```

### GitHub Flow

A simple, lightweight workflow, ideal for continuous deployment.

**Principle:**

1. Create a branch from `main`
2. Add commits
3. Open a Pull Request
4. Review and discussion
5. Merge into `main`
6. Deploy

```bash
git switch -c feature/new-button
# ... develop and commit ...
git push -u origin feature/new-button
# Open a Pull Request on GitHub
```

### Trunk-based development

Everyone works directly on `main` with very short-lived branches (< 1 day).

**Principle:**

- Very short-lived branches
- Frequent integration into `main`
- Feature flags for incomplete code
- Suited to experienced teams with robust CI/CD

### Workflow comparison

| Aspect         | Git Flow           | GitHub Flow     | Trunk-based             |
| -------------- | ------------------ | --------------- | ----------------------- |
| **Complexity** | High               | Low             | Low                     |
| **Branches**   | Multiple permanent | `main` only     | `main` only             |
| **Releases**   | Planned            | Continuous      | Continuous              |
| **Team**       | Large, structured  | Small to medium | Experienced             |
| **CI/CD**      | Optional           | Recommended     | Required                |
| **Ideal for**  | Versioned software | SaaS, web apps  | Startups, mature DevOps |

## Advanced commands {#advanced}

### Cherry-pick

Apply a specific commit to the current branch, without merging the whole branch:

```bash
# Apply a commit
git cherry-pick abc1234

# Apply without committing (keep it staged)
git cherry-pick --no-commit abc1234

# Apply several commits
git cherry-pick abc1234 def5678
```

**Use case**: A bug fix is on a feature branch, but you need to apply it to `main` immediately without merging the whole feature.

### Bisect

Find the commit that introduced a bug using an automatic binary search:

```bash
# Start the search
git bisect start

# Mark the current commit as bad
git bisect bad

# Mark a known commit as good
git bisect good abc1234

# Git checks out an intermediate commit
# Test, then mark:
git bisect good    # if the bug is not present
git bisect bad     # if the bug is present

# Repeat until you find the culprit commit

# End the search
git bisect reset
```

Git splits the history in two at each step. Out of 1000 commits, it finds the culprit in ~10 steps.

### Reflog

The history of **all local actions** (even "lost" commits):

```bash
# See the reflog
git reflog

# Recover a commit after a reset --hard
git reflog
# Find the SHA of the lost commit
git reset --hard abc1234
```

> **Tip**: The reflog is your safety net. Even after a `reset --hard`, the commits remain accessible through the reflog for 90 days by default.

### Blame

See who modified each line of a file and when:

```bash
# Annotate a file
git blame file.txt

# Annotate a range of lines
git blame -L 10,20 file.txt

# Ignore whitespace changes
git blame -w file.txt
```

### Advanced log

```bash
# Search in commit messages
git log --grep="login"

# Search in the modified content
git log -S "functionName"

# Commits by a specific author
git log --author="Name"

# Commits between two dates
git log --after="2024-01-01" --before="2024-12-31"

# Commits touching a file
git log -- src/app.tsx

# Custom format
git log --pretty=format:"%h %an %s" --graph

# Summary of contributions
git shortlog -sn
```

## Aliases and productivity {#aliases}

Git aliases let you create shortcuts for frequent commands.

### Setting up aliases

```bash
# Simple aliases
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.sw switch
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.df diff

# Aliases with options
git config --global alias.lg "log --oneline --graph --all --decorate"
git config --global alias.last "log -1 --oneline"
git config --global alias.unstage "restore --staged"
git config --global alias.undo "reset --soft HEAD~1"
git config --global alias.amend "commit --amend --no-edit"

# Aliases to see merged/unmerged branches
git config --global alias.merged "branch --merged"
git config --global alias.unmerged "branch --no-merged"
```

### Usage

```bash
git st          # git status
git lg          # full graphical log
git last        # last commit
git unstage .   # unstage everything
git undo        # undo the last commit
```

> **Tip**: You can also edit the `~/.gitconfig` file directly:
>
> ```ini
> [alias]
>     st = status
>     lg = log --oneline --graph --all --decorate
>     last = log -1 --oneline
> ```

## Troubleshooting {#troubleshooting}

### Detached HEAD

**Symptom**: Git says `HEAD detached at abc1234`.

**Cause**: You checked out a commit instead of a branch.

**Solution**:

```bash
# Create a branch from the current position
git switch -c my-branch

# Or go back to an existing branch
git switch main
```

### Push rejected (non fast-forward)

**Symptom**: `! [rejected] main -> main (non-fast-forward)`

**Cause**: The remote contains commits that you do not have locally.

**Solution**:

```bash
# Fetch and integrate the remote changes
git pull --rebase origin main

# Then push
git push origin main
```

### Commit on the wrong branch

**Symptom**: You committed on `main` instead of your feature branch.

**Solution**:

```bash
# Create the feature branch at the current commit
git branch feature/my-feature

# Go back to the previous commit on main
git reset --hard HEAD~1

# Switch to the feature branch
git switch feature/my-feature
```

### Large file pushed by mistake

**Symptom**: A large file was committed and blocks the push. For recurring binary files, see [Git LFS](/en/help/git/large).

**Solution**:

```bash
# Remove the file from the last commit
git reset --soft HEAD~1
git restore --staged big-file.bin
git commit -m "FEATURE: scope: Description without the big file"

# Add it to .gitignore to prevent it from happening again
```

### Recovering lost changes

```bash
# Check the reflog to find the commit
git reflog

# Restore from the reflog
git reset --hard HEAD@{2}

# Or cherry-pick a specific commit
git cherry-pick abc1234
```

### Aborting a rebase in progress

```bash
git rebase --abort
```

### Changing the last commit message

```bash
# If the commit has not been pushed yet
git commit --amend -m "New message"

# If the commit has already been pushed (warning: force push required)
git commit --amend -m "New message"
git push --force-with-lease origin my-branch
```

> **Note**: Use `--force-with-lease` instead of `--force`. This option checks that nobody has pushed new commits in the meantime, which avoids overwriting a colleague's work.

## Going further {#next}

- [Commit style guide](/en/help/git/commit) — conventions for structured commit messages
- [Git internals](/en/help/git/internals) — understanding objects, refs and the `.git` folder
- [Large repositories](/en/help/git/large) — Git LFS, shallow clone, sparse-checkout
- [GitHub Pages](/en/help/github/pages) — host a static site straight from your Git repository
