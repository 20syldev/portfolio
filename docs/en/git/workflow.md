---
title: Daily Workflow
description: Everyday Git commands, managing remote repositories (GitHub), and the .gitignore file.
---

## Essential commands {#essentials}

### Creating a repository

```bash
# Initialize a new repository in the current folder
git init

# Initialize in a new folder
git init my-project
cd my-project

# Clone an existing repository
git clone https://github.com/user/repo.git
git clone https://github.com/user/repo.git local-name   # with a different name
```

### Daily work cycle

```bash
# 1. Check the state of the files
git status

# 2. See the unstaged changes (in the working directory)
git diff

# 3. See the staged changes (ready to be committed)
git diff --staged

# 4. Add files to the staging area
git add file.txt
git add src/
git add .                  # Add everything (watch out for sensitive files)

# 5. Commit the changes
git commit -m "FEATURE/MINOR: auth: Add login form"

# 6. See the history
git log
git log --oneline
git log --oneline --graph --all
```

> **Tip**: Check the [commit style guide](/en/help/git/commit) to adopt a structured naming convention.

### Summary table of the basic commands

| Command      | Description              | Example                   |
| ------------ | ------------------------ | ------------------------- |
| `git init`   | Create a new repository  | `git init my-project`     |
| `git clone`  | Copy a remote repository | `git clone url`           |
| `git status` | State of the files       | `git status`              |
| `git add`    | Add to the staging area  | `git add file.txt`        |
| `git commit` | Record a snapshot        | `git commit -m "message"` |
| `git diff`   | See the differences      | `git diff --staged`       |
| `git log`    | Browse the history       | `git log --oneline`       |
| `git show`   | Details of a commit      | `git show abc1234`        |

## Remote repositories {#remotes}

A remote repository (remote) is a version of the project hosted on a server (GitHub, GitLab, Bitbucket, etc.). For example, GitHub lets you [host a static site for free](/en/help/github/pages) straight from your repository with GitHub Pages.

### Access protocols

Git supports several protocols to communicate with a remote repository:

| Protocol       | URL                                      | Usage                                                 |
| -------------- | ---------------------------------------- | ----------------------------------------------------- |
| **HTTPS**      | `https://github.com/user/repo.git`       | Simple access, token authentication                   |
| **SSH**        | `git@github.com:user/repo.git`           | Key-based authentication, recommended for development |
| **ssh://**     | `ssh://git@github.com/user/repo.git`     | Explicit form of the SSH protocol                     |
| **git+ssh://** | `git+ssh://git@github.com/user/repo.git` | Alias of `ssh://`, sometimes used in scripts          |
| **Git**        | `git://github.com/user/repo.git`         | Read-only, unauthenticated, unencrypted               |
| **Local**      | `/path/to/repo.git`                      | Repository on the same file system                    |

> **Tip**: Prefer **SSH** for your personal projects (no token to manage) and **HTTPS** for CI/CD environments or when SSH is not available.

### Setting up SSH access

```bash
# Generate an SSH key (if you don't have one)
ssh-keygen -t ed25519 -C "you@email.com"

# Start the SSH agent and add the key
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Test the connection
ssh -T git@github.com
```

Then add the public key (`~/.ssh/id_ed25519.pub`) to the SSH settings of your platform (GitHub, GitLab, etc.).

### Changing the protocol of an existing remote

```bash
# Switch from HTTPS to SSH
git remote set-url origin git@github.com:user/repo.git

# Switch from SSH to HTTPS
git remote set-url origin https://github.com/user/repo.git

# Use the explicit ssh:// form
git remote set-url origin ssh://git@github.com/user/repo.git
```

### Managing remotes

```bash
# List the configured remotes
git remote -v

# Add a remote (HTTPS)
git remote add origin https://github.com/user/repo.git

# Add a remote (SSH)
git remote add origin git@github.com:user/repo.git

# Rename a remote
git remote rename origin upstream

# Remove a remote
git remote remove upstream

# See the details of a remote
git remote show origin
```

### Synchronizing with the remote

```bash
# Fetch the changes without integrating them
git fetch origin

# Fetch and integrate the changes
git pull origin main

# Send the local changes
git push origin main

# Push a new branch and track it
git push -u origin feature/login

# Delete a remote branch
git push origin --delete feature/login
```

### Pull vs Fetch

| Action                | `git fetch`              | `git pull`            |
| --------------------- | ------------------------ | --------------------- |
| **Downloads**         | Yes                      | Yes                   |
| **Integrates**        | No                       | Yes (merge or rebase) |
| **Risk of conflict**  | No                       | Yes                   |
| **Recommended usage** | Check before integrating | Quick integration     |

> **Tip**: Prefer `git fetch` followed by a `git merge` or `git rebase` to stay in control of how changes are integrated.

```bash
# Recommended approach
git fetch origin
git log --oneline origin/main..main    # See the differences
git merge origin/main                  # Integrate if everything looks good
```

## The .gitignore file {#gitignore}

The `.gitignore` file tells Git which files and folders **not** to track. It lives at the root of the project.

### Pattern syntax

| Pattern          | Description                                 | Example                  |
| ---------------- | ------------------------------------------- | ------------------------ |
| `file.txt`       | A specific file                             | `secret.env`             |
| `*.log`          | All `.log` files                            | `error.log`, `debug.log` |
| `folder/`        | An entire folder                            | `node_modules/`, `dist/` |
| `**/logs`        | `logs` folder at any level                  | `src/logs/`, `app/logs/` |
| `!important.log` | Exception (do not ignore)                   | Keep a specific file     |
| `doc/*.txt`      | `.txt` files in `doc/` (not the subfolders) | `doc/notes.txt`          |
| `doc/**/*.txt`   | `.txt` files in `doc/` and its subfolders   | `doc/a/b/notes.txt`      |

### Example of a common .gitignore

```gitignore
# Dependencies
node_modules/
vendor/
.venv/

# Build and output
dist/
build/
out/
.next/

# Environment and secrets (see /en/help/hardening/secrets)
.env
.env.local
.env*.local

# IDEs and editors
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Cache
.cache/
.turbo/
```

### Global .gitignore

To ignore files specific to your environment across all your projects:

```bash
# Create a global gitignore
git config --global core.excludesFile ~/.gitignore_global
```

```gitignore
# ~/.gitignore_global
.DS_Store
Thumbs.db
.vscode/
.idea/
*.swp
```

### Already tracked file

If a file is already tracked by Git, adding it to `.gitignore` is not enough. You first have to remove it from tracking:

```bash
# Remove from tracking without deleting the file
git rm --cached file.txt

# Remove an entire folder from tracking
git rm -r --cached folder/

# Then commit
git commit -m "CLEANUP/MINOR: config: Remove tracked files now in .gitignore"
```

## Going further {#next}

- [Branches and merging](/en/help/git/branches) — working on several features in parallel
- [Fixing mistakes](/en/help/git/corrections) — stash, undoing commits, tags
- [Advanced commands](/en/help/git/advanced) — cherry-pick, bisect, aliases and team workflows
