---
title: Signing your Git commits
description: Configure Git to sign every commit automatically with GPG — local verification and the "Verified" badge on GitHub.
---

## Why sign your commits? {#why}

By default, anyone can create a commit with your name and email:

```bash
git commit --author="Alice Dupont <alice@example.com>" -m "Commit"
```

Git does not verify identity. GPG signing solves this problem:

- **Authenticity** — Cryptographically proves that the commit really comes from you
- **"Verified" badge** — GitHub shows a green badge next to each signed commit
- **Supply chain security** — Protects your project against spoofed commits
- **Trust** — Contributors and users know the code is authentic

## Configure Git with GPG {#config}

### Step 1 — Find your key ID

```bash
gpg --list-secret-keys --keyid-format=long
```

```
sec   ed25519/6E4F9B11A8475F3D 2025-02-07 [SC]
      3AA5C343B0D24DF12E890C726E4F9B11A8475F3D
uid                 [ultimate] Alice Dupont <alice@example.com>
```

The Key ID is the part after `ed25519/`: **`6E4F9B11A8475F3D`**

### Step 2 — Link the key to Git

```bash
# Set the signing key
git config --global user.signingkey 6E4F9B11A8475F3D

# Set the GPG program (important on some systems)
git config --global gpg.program gpg
```

> **Important**: The email in your GPG key (`alice@example.com`) must match the email configured in Git (`user.email`) and the one on your GitHub account.

### Step 3 — Sign a commit manually

```bash
git commit -S -m "MINOR: app: Add signed commit example"
```

The `-S` flag (uppercase) enables signing for this commit. GPG will ask for your passphrase (if it is not cached).

### Step 4 — Enable automatic signing

To stop adding `-S` to every commit:

```bash
# Sign all commits automatically
git config --global commit.gpgsign true

# Sign all tags automatically
git config --global tag.gpgsign true
```

From now on, every `git commit` and `git tag` will be signed automatically.

## Verify signatures {#verify}

### See signatures in the log

```bash
git log --show-signature -1
```

```
commit a3f8c21 (HEAD -> main)
gpg: Signature made Fri 07 Feb 2025 10:30:00 AM CET
gpg:                using EDDSA key 3AA5C343B0D24DF12E890C726E4F9B11A8475F3D
gpg: Good signature from "Alice Dupont <alice@example.com>" [ultimate]
Author: Alice Dupont <alice@example.com>
Date:   Fri Feb 7 10:30:00 2025 +0100

    MINOR: app: Add signed commit example
```

- `Good signature` = the signature is valid
- `[ultimate]` = you trust this key (it is your own)

### Verify a specific commit

```bash
git verify-commit HEAD
git verify-commit a3f8c21
```

### Custom log format

```bash
# Show signature status inline
git log --pretty=format:"%h %G? %s" -5
```

| `%G?` code | Meaning                                    |
| ---------- | ------------------------------------------ |
| `G`        | Valid signature (Good)                     |
| `B`        | Invalid signature (Bad)                    |
| `U`        | Valid signature, untrusted key (Untrusted) |
| `N`        | No signature (None)                        |

## Sign tags {#tags}

Signed tags are particularly useful for releases:

### Create a signed tag

```bash
git tag -s v1.0.0 -m "Release 1.0.0"
```

The `-s` flag (lowercase here) signs the tag with your GPG key.

### Verify a signed tag

```bash
git verify-tag v1.0.0
```

```
gpg: Signature made Fri 07 Feb 2025 10:30:00 AM CET
gpg:                using EDDSA key 3AA5C343B0D24DF12E890C726E4F9B11A8475F3D
gpg: Good signature from "Alice Dupont <alice@example.com>" [ultimate]
```

### See the details of a tag

```bash
git tag -v v1.0.0
```

## GPG Agent configuration {#agent}

The **gpg-agent** is a daemon that caches your passphrase so you don't have to retype it on every commit.

### Configure the TTY

GPG needs to know which terminal to use to display the passphrase prompt:

```bash
# Add to your ~/.bashrc or ~/.zshrc
export GPG_TTY=$(tty)
```

> **Essential**: Without this line, you risk the `Inappropriate ioctl for device` error. It is the number one cause of GPG signing problems.

### Configure pinentry

The **pinentry** program displays the passphrase entry window. Several variants exist:

| Program           | Type           | System      |
| ----------------- | -------------- | ----------- |
| `pinentry-curses` | Terminal       | Linux       |
| `pinentry-tty`    | Basic terminal | Linux       |
| `pinentry-gnome3` | GTK graphical  | Linux GNOME |
| `pinentry-qt`     | Qt graphical   | Linux KDE   |
| `pinentry-mac`    | Graphical      | macOS       |

Configure it in `~/.gnupg/gpg-agent.conf`:

```ini
# Linux (terminal)
pinentry-program /usr/bin/pinentry-curses

# macOS
pinentry-program /opt/homebrew/bin/pinentry-mac
```

Then restart the agent:

```bash
gpgconf --kill gpg-agent
```

### Cache duration

By default, gpg-agent caches the passphrase for 10 minutes. To change it in `~/.gnupg/gpg-agent.conf`:

```ini
# Cache for 1 hour after last use
default-cache-ttl 3600

# Maximum cache duration: 4 hours
max-cache-ttl 14400
```

## Going further {#next}

- [GitHub integration](/en/help/gpg/github) — add your key to GitHub and get the "Verified" badge
- [Troubleshooting](/en/help/gpg/troubleshooting) — fix common signing errors
