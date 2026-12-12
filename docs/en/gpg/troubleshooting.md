---
title: Troubleshooting
description: Diagnose common GPG errors, fix Git signing and pinentry problems.
---

## Common errors and solutions {#errors}

### `gpg: signing failed: No secret key`

```
error: gpg failed to sign the data
fatal: failed to write commit object
```

**Translation**: Git is trying to sign with a key that does not exist in your keyring.

**Possible causes**:

- The `user.signingkey` in Git does not match any private key
- The key has expired
- The email in Git (`user.email`) does not match the one in the GPG key

**Solution**:

```bash
# Check which key Git is trying to use
git config --global user.signingkey

# List your actual secret keys
gpg --list-secret-keys --keyid-format=long

# Fix the key ID if needed
git config --global user.signingkey CORRECT_KEY_ID
```

### `gpg: signing failed: Inappropriate ioctl for device`

```
gpg: signing failed: Inappropriate ioctl for device
error: gpg failed to sign the data
```

**Translation**: GPG does not know which terminal to use to display the passphrase prompt.

**Solution**:

```bash
# Add to ~/.bashrc or ~/.zshrc
export GPG_TTY=$(tty)
```

Then reload your shell:

```bash
source ~/.bashrc
# or
source ~/.zshrc
```

> This is the most frequent error. If you remember only one thing from this page, it is `export GPG_TTY=$(tty)`.

### `error: gpg failed to sign the data`

**Translation**: Generic message that can have several causes.

**Diagnosis**:

```bash
# Test GPG signing directly (outside of Git)
echo "test" | gpg --clearsign
```

If this command fails too, the problem comes from GPG itself (not Git). Check:

1. Is the GPG agent running? → `gpgconf --kill gpg-agent && gpg-agent --daemon`
2. Is pinentry installed? → `which pinentry`
3. Is the TTY configured? → `echo $GPG_TTY`

### `gpg: public key decryption failed: No pinentry`

```
gpg: public key decryption failed: No pinentry
gpg: decryption failed: No secret key
```

**Translation**: GPG cannot find the `pinentry` program to display the passphrase prompt.

**Solution**:

```bash
# Install pinentry (Debian/Ubuntu)
sudo apt install pinentry-curses

# Verify it works
which pinentry
# → /usr/bin/pinentry

# Or configure a specific pinentry in ~/.gnupg/gpg-agent.conf
echo "pinentry-program /usr/bin/pinentry-curses" >> ~/.gnupg/gpg-agent.conf
gpgconf --kill gpg-agent
```

### Commits show "Unverified" on GitHub

The commit is signed but GitHub does not show the "Verified" badge.

**Check in order**:

1. **Key added to GitHub?** → Settings → SSH and GPG keys → check that the key is listed
2. **Matching email?** → The commit email (`git config user.email`) must match a verified email in your GitHub account
3. **Email in the GPG key?** → The key must contain a UID with that same email (`gpg --list-keys`)
4. **Expired key?** → Check the expiration date in `gpg --list-keys`
5. **Key updated on GitHub?** → If you extended the expiration, you need to re-export and re-add the key on GitHub

```bash
# Quick diagnostic
git log --show-signature -1
git config user.email
gpg --list-keys --keyid-format=long
```

## Debug GPG {#debug}

### Verbose mode

```bash
# Verbose GPG output
gpg --verbose --verify file.sig

# Very verbose
gpg -vvv --verify file.sig
```

### Test signing outside Git

```bash
echo "test" | gpg --clearsign
```

If it works, the problem comes from the Git configuration, not GPG.

### Check the agent

```bash
# Check if gpg-agent is running
gpg-connect-agent /bye
# → OK

# Show agent configuration
gpgconf --list-options gpg-agent
```

### Agent logs

To enable detailed logs in `~/.gnupg/gpg-agent.conf`:

```ini
verbose
log-file /tmp/gpg-agent.log
```

Then restart and check:

```bash
gpgconf --kill gpg-agent
# Trigger an operation (sign, decrypt)
cat /tmp/gpg-agent.log
```

## Reset the GPG Agent {#agent}

When the agent behaves unexpectedly, restarting it often fixes the problem:

```bash
# Kill the agent
gpgconf --kill gpg-agent

# It restarts automatically on next GPG operation
# Or start it manually
gpg-agent --daemon
```

### Flush the passphrase cache

```bash
# Flush all cached passphrases
gpg-connect-agent reloadagent /bye
```

### Full reset

As a last resort, if nothing works:

```bash
# Kill everything
gpgconf --kill all

# Restart
gpg-agent --daemon
```

> **Note**: This does not delete your keys. Only the running processes are restarted.

## Specific problems {#specific}

### macOS and pinentry

On macOS, the default `pinentry` may not work correctly with some terminals.

```bash
# Install pinentry-mac
brew install pinentry-mac

# Configure GPG to use it
echo "pinentry-program $(which pinentry-mac)" >> ~/.gnupg/gpg-agent.conf

# Restart the agent
gpgconf --kill gpg-agent
```

`pinentry-mac` shows a native macOS window and can store the passphrase in the Keychain.

### WSL (Windows Subsystem for Linux)

In WSL, Linux's graphical `pinentry` does not work because there is no display server by default.

```bash
# Use terminal-based pinentry
echo "pinentry-program /usr/bin/pinentry-curses" >> ~/.gnupg/gpg-agent.conf
gpgconf --kill gpg-agent

# And always set GPG_TTY
echo 'export GPG_TTY=$(tty)' >> ~/.bashrc
source ~/.bashrc
```

### VS Code and signing

VS Code uses its own integrated terminal, which may not inherit `GPG_TTY`.

**Solution 1** — Add to the VS Code settings (`settings.json`):

```json
{
    "terminal.integrated.env.linux": {
        "GPG_TTY": "${env:TTY}"
    }
}
```

**Solution 2** — Use `pinentry-curses` or a graphical pinentry that does not depend on the TTY:

```bash
# Use a graphical pinentry on Linux
sudo apt install pinentry-gnome3
echo "pinentry-program /usr/bin/pinentry-gnome3" >> ~/.gnupg/gpg-agent.conf
gpgconf --kill gpg-agent
```

**Solution 3** — Configure `gpg-agent` to allow loopback pinentry:

```ini
# In ~/.gnupg/gpg-agent.conf
allow-loopback-pinentry
```

```ini
# In ~/.gnupg/gpg.conf
pinentry-mode loopback
```

> **Note**: Loopback mode is less secure because the passphrase passes through the calling process. Prefer a graphical pinentry when possible.

### Git GUI and graphical clients

Graphical Git clients (GitKraken, Sourcetree, etc.) may not inherit the `GPG_TTY` configuration. Solutions:

1. Use a graphical pinentry (no dependency on the terminal)
2. Increase `default-cache-ttl` to keep the passphrase cached longer
3. Check the client's specific documentation

## Going further {#next}

- [Signing your commits](/en/help/gpg/signing) — review the signing configuration
- [GitHub integration](/en/help/gpg/github) — check the "Verified" badge
- [Installation](/en/help/gpg/installation) — review the initial configuration
