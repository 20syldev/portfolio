---
title: Git for Beginners
description: Understand and use Git from scratch, without jargon, with concrete examples and everyday analogies.
---

## What is Git, exactly? {#intro}

Imagine you are working on a novel. Every time you finish a chapter, you photocopy the whole manuscript and file it in a binder. If you botch the next chapter, you just reopen the last copy and start again from there.

**Git is exactly that** — but for code:

- Each "copy" is called a **commit**
- The "binder" is called a **repository** (often shortened to _repo_)
- The tool that manages all of this is called **Git**
- The website that hosts your binder online is called **GitHub** (or GitLab, Bitbucket...)

> Git ≠ GitHub. Git is the tool installed on your computer. GitHub is a website that stores your repositories online.

### Why not just make manual copies?

| Manual copies                                                          | Git                                          |
| ---------------------------------------------------------------------- | -------------------------------------------- |
| `project_v1`, `project_v2`, `project_final`, `project_really_final`... | A single folder, clean history               |
| No way to know what changed between two versions                       | Each commit lists exactly what changed       |
| Collaborating = emailing zips to each other                            | Everyone works on the same online repository |
| No way to go back to a precise state                                   | Roll back with a single command              |

## Installation in 5 minutes {#install}

### Installing Git

```bash
# Linux (Debian/Ubuntu)
sudo apt install git

# macOS (with Homebrew)
brew install git

# Windows: download from https://git-scm.com/install
```

Check that it works:

```bash
git --version
# git version 2.43.0
```

### Introducing yourself to Git (do this only once)

Git needs to know who you are to sign your commits:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@email.com"
```

> This information will appear in every commit you make. Use the same email address as your GitHub account.

## Your first Git project {#project}

Here is a complete scenario, step by step. Imagine you are building a simple website.

### Step 1 — Create the repository

```bash
mkdir my-site
cd my-site
git init
```

What you will see:

```
Initialized empty Git repository in /home/you/my-site/.git/
```

Git created a hidden `.git/` folder in your project — that is where it stores the whole history. Do not touch this folder.

### Step 2 — Create a file

```bash
echo "<h1>Hello</h1>" > index.html
```

### Step 3 — Check the state

```bash
git status
```

```
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        index.html

nothing added to commit but untracked files present
```

Git sees the file but does not track it yet. It is your "unarchived draft".

### Step 4 — Add the file to the staging area

```bash
git add index.html
```

```bash
git status
```

```
On branch main

No commits yet

Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
        new file:   index.html
```

The file is now "ready to be archived" (in the _staging area_).

### Step 5 — Make the commit (create the copy)

```bash
git commit -m "MINOR: app: Add index page"
```

```
[main (root-commit) a3f8c21] MINOR: app: Add index page
 1 file changed, 1 insertion(+)
 create mode 100644 index.html
```

Congratulations, you have your first commit! Git created a copy with a unique identifier (`a3f8c21`).

### Step 6 — See the history

```bash
git log --oneline
```

```
a3f8c21 (HEAD -> main) MINOR: app: Add index page
```

## The 3 everyday commands {#daily}

90% of the time, you will only use these 3 commands:

```
[Your files]  --git add-->  [Staging area]  --git commit-->  [History]
  (modified)                (ready to archive)                (archived)
```

### `git add` — "I want to archive this file"

```bash
git add file.txt             # A single file
git add src/                 # A whole folder
git add .                    # Everything that changed (use with caution)
```

> Analogy: `git add` is like putting papers in an envelope before sending it. You choose what goes in before sealing it.

### `git commit` — "I archive now"

```bash
git commit -m "MINOR: app: Description of what I did"
```

> Analogy: `git commit` is sealing the envelope and putting it in the binder with a label. The label is your commit message.

The message must explain **what you did and why**, not how. Bad: `"edit"`. Good: `"MINOR: auth: Fix login redirect after session expiry"`.

### `git push` — "I send my history to GitHub"

```bash
git push origin main
```

> Analogy: `git push` is photocopying your binder and sending the copy to an online vault (GitHub). Even if your computer burns down, your code is backed up.

## Connecting your project to GitHub {#github}

### Create the repository on GitHub

1. Go to [github.com](https://github.com) and log in
2. Click **New repository** (green button)
3. Give it a name, leave everything else as default
4. **Do not check** "Add a README file" if you already have code locally
5. Click **Create repository**

### Link your local repository to GitHub

GitHub will give you a command to copy and paste. It looks like this:

```bash
git remote add origin https://github.com/your-username/my-site.git
git push -u origin main
```

After that, a plain `git push` will be enough for all later pushes.

## Getting an existing project {#clone}

If the project is already on GitHub (or a colleague shared a link with you):

```bash
git clone https://github.com/user/repo.git
cd repo
```

Git downloads the whole project **with its complete history**.

## Visual diagrams {#diagrams}

### What happens when you work

```
    HARD DRIVE       STAGING AREA        LOCAL REPO           GITHUB
   ──────────        ─────────────       ───────────          ──────

  ┌──────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
  │index.html│       │index.html│       │ commit 3 │       │ commit 3 │
  │style.css │       │style.css │       │ commit 2 │       │ commit 2 │
  │script.js │       │          │       │ commit 1 │       │ commit 1 │
  └──────────┘       └──────────┘       └──────────┘       └──────────┘
        │                  ▲                  ▲                  ▲
        └── git add ───────┘                  │                  │
                           └── git commit ────┘                  │
                                              └── git push ──────┘
```

### The classic cycle

```
 1. Modify a file
        │
        ▼
 2. git status    ← see what changed
        │
        ▼
 3. git add .     ← select the changes
        │
        ▼
 4. git commit -m "message"   ← create the copy
        │
        ▼
 5. git push      ← send to GitHub
```

## Common errors and what they mean {#errors}

### `not a git repository`

```
fatal: not a git repository (or any of the parent directories): .git
```

**Translation**: You are not in a folder managed by Git.

**Solution**: Check with `pwd` that you are in the right folder, then run `git init` if it is a new project, or `git clone url` if the project is on GitHub.

### `rejected — non-fast-forward`

```
! [rejected]   main -> main (non-fast-forward)
error: failed to push some refs to 'github.com:...'
hint: Updates were rejected because the tip of your current branch is behind
```

**Translation**: Someone (or you from another computer) pushed commits to GitHub that you do not have locally. GitHub refuses to overwrite those commits.

**Solution**:

```bash
git pull --rebase origin main   # Fetch the remote commits and replay yours on top
git push origin main            # Now it should go through
```

### `CONFLICT`

```
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.
```

**Translation**: You and someone else modified **the same line** of the same file. Git does not know which version to keep.

**Solution**: Open the file in question. You will see markers like this:

```
<<<<<<< HEAD
<h1>Hello</h1>
=======
<h1>Hello World</h1>
>>>>>>> feature/translation
```

Choose the version you want to keep (or combine both), remove the `<<<<<<<`, `=======`, `>>>>>>>` markers, then:

```bash
git add index.html
git commit
```

### `HEAD detached`

```
HEAD detached at a3f8c21
```

**Translation**: You are "looking at" an old commit directly, without being on a branch. It is like opening an old copy in read-only mode — if you make changes here, they may be lost.

**Solution**:

```bash
git switch main    # Go back to the main branch
```

If you made important changes in the "detached HEAD" state and want to keep them:

```bash
git switch -c my-new-branch    # Create a branch to save them
```

### `Please tell me who you are`

```
Author identity unknown

*** Please tell me who you are.

Run
  git config --global user.email "you@example.com"
  git config --global user.name "Your Name"
```

**Translation**: You have never configured your Git identity.

**Solution**: Copy and paste the two commands Git gives you, with your real information.

## Going further {#next}

Now that you have the basics, you can explore:

- [Git basics](/en/help/git/basics) — core concepts and essential commands
- [Daily workflow](/en/help/git/workflow) — remote repositories and `.gitignore`
- [Branches and merging](/en/help/git/branches) — working on several features in parallel
- [Fixing mistakes](/en/help/git/corrections) — stash, undoing commits, tags
- [Commit style guide](/en/help/git/commit) — conventions for structured commit messages
