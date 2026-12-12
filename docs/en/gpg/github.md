---
title: GitHub integration
description: Add your GPG key to GitHub, get the "Verified" badge, enable vigilant mode and check the complete workflow.
---

## Export your public key {#export}

GitHub needs your public key to verify your signatures. Export it in ASCII format:

```bash
gpg --armor --export 6E4F9B11A8475F3D
```

```
-----BEGIN PGP PUBLIC KEY BLOCK-----

mDMEZ...
...
-----END PGP PUBLIC KEY BLOCK-----
```

Copy the **whole** block, including the `-----BEGIN` and `-----END` lines.

> **Tip**: To copy straight to the clipboard:
>
> ```bash
> # Linux (X11)
> gpg --armor --export 6E4F9B11A8475F3D | xclip -selection clipboard
>
> # Linux (Wayland)
> gpg --armor --export 6E4F9B11A8475F3D | wl-copy
>
> # macOS
> gpg --armor --export 6E4F9B11A8475F3D | pbcopy
> ```

## Add the key to GitHub {#add}

1. Go to [github.com](https://github.com) and sign in
2. Click your avatar at the top right → **Settings**
3. In the sidebar, click **SSH and GPG keys**
4. In the "GPG keys" section, click **New GPG key**
5. Give it a descriptive title (e.g. `ed25519 - laptop`)
6. Paste the public key block exported in the previous step
7. Click **Add GPG key**

GitHub validates the key and links it to your account. All commits signed with this key whose email matches your account will be marked "Verified".

## The "Verified" badge {#verified}

When you push a signed commit, GitHub shows a badge next to the commit message. Here are the possible statuses:

| Badge                   | Meaning                                   | Cause                                                                    |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| **Verified** (green)    | Valid signature, recognized key           | Commit signed with a GPG key added to the GitHub account, matching email |
| **Partially verified**  | Valid signature but incomplete conditions | The commit email does not exactly match the one on the GitHub account    |
| **Unverified** (orange) | Signature present but not validated       | Key not added to GitHub, expired key, or non-matching email              |
| No badge                | Unsigned commit                           | No GPG signature on the commit                                           |

### Conditions to get "Verified"

For a commit to show the green badge, **all** of these conditions must be met:

1. The commit is signed with a valid GPG key (not expired, not revoked)
2. The matching public key is added to your GitHub account
3. The commit email (`user.email` in Git) matches a verified email on your GitHub account
4. The GPG key contains a UID with that same email

## Vigilant mode {#vigilant}

By default, GitHub marks unsigned commits as "neutral" (no badge). **Vigilant mode** changes this behavior:

- All commits that are **unsigned** or signed with an **unrecognized** key show an "Unverified" badge
- Only correctly signed commits show "Verified"

### Enable vigilant mode

1. Go to **Settings** → **SSH and GPG keys**
2. In the "Vigilant mode" section, check **Flag unsigned commits as unverified**

> **Good practice**: Only enable vigilant mode when you are sure that **all** your commits are signed (including merge commits, squashes done through the GitHub interface, etc.). Otherwise, you will see many "Unverified" badges on your own commits.

## Email and identity {#email}

The email is the link between your GPG key, Git and GitHub. All three must match.

### Check consistency

```bash
# Email in Git config
git config --global user.email
# → alice@example.com

# Email in GPG key
gpg --list-keys --keyid-format=long
# → uid [ultimate] Alice Dupont <alice@example.com>
```

The email must also be **verified** in the GitHub settings (Settings → Emails).

### Use GitHub's noreply email

If you prefer not to expose your email in commits, you can use the noreply address provided by GitHub:

```
ID+username@users.noreply.github.com
```

In that case, add this email as a UID in your GPG key:

```bash
gpg --edit-key alice@example.com
gpg> adduid
# Enter the noreply email
gpg> save
```

Then update your key on GitHub (delete and re-add the updated public key).

## Check that everything works {#test}

Here is the complete workflow to test your configuration end to end:

### 1. Check the Git configuration

```bash
git config --global user.signingkey
# → 6E4F9B11A8475F3D

git config --global commit.gpgsign
# → true
```

### 2. Create a test commit

```bash
echo "test" >> test.txt
git add test.txt
git commit -m "MINOR: app: Test GPG signature"
```

If the passphrase is requested and the commit succeeds, signing works.

### 3. Verify the signature locally

```bash
git verify-commit HEAD
```

```
gpg: Signature made ...
gpg: Good signature from "Alice Dupont <alice@example.com>" [ultimate]
```

### 4. Push and check on GitHub

```bash
git push
```

Go to your GitHub repository and open the latest commit. You should see the **Verified** badge next to the message.

### 5. Clean up the test commit

```bash
git reset --soft HEAD~1
git restore --staged test.txt
rm test.txt
```

## Going further {#next}

- [Advanced usage](/en/help/gpg/advanced) — export, import, revocation and encryption
- [Troubleshooting](/en/help/gpg/troubleshooting) — fix "Unverified" badge problems
- [Signing your commits](/en/help/gpg/signing) — go back to the Git configuration details
