---
title: Key generation and management
description: Create a GPG key pair, choose the algorithm, manage subkeys, list and delete keys.
---

## Generate a GPG key {#generate}

### Quick generation

The interactive command guides you through each choice:

```bash
gpg --full-generate-key
```

```
Please select what kind of key you want:
   (1) RSA and RSA
   (9) ECC (sign and encrypt) *default*
   (10) ECC (sign only)
Your selection? 9

Please select which elliptic curve you want:
   (1) Curve 25519 *default*
Your selection? 1

Please specify how long the key should be valid.
         0 = key does not expire
      <n>  = key expires in n days
      <n>w = key expires in n weeks
      <n>m = key expires in n months
      <n>y = key expires in n years
Key is valid for? 2y

Real name: Alice Dupont
Email address: alice@example.com
Comment:
```

GPG then generates your key pair (ed25519 primary key for signing, cv25519 subkey for encryption) and asks you for a passphrase.

> **Good practice**: Choose a strong passphrase. It protects your private key even if someone gets access to your disk.

### Choosing the algorithm

| Algorithm         | Key size  | Security   | Speed     | Recommendation        |
| ----------------- | --------- | ---------- | --------- | --------------------- |
| **ed25519** (ECC) | 256 bits  | Very high  | Very fast | ✓ Recommended         |
| RSA               | 4096 bits | High       | Slow      | Compatible everywhere |
| RSA               | 2048 bits | Sufficient | Medium    | Minimum acceptable    |

**ed25519** has been the default since GPG 2.3. It offers better security with much shorter keys and faster operations. GitHub, GitLab and almost all modern tools support it.

> **Note**: If you have to interact with older systems that do not support ed25519, use RSA 4096.

### Expiration date

It is **strongly recommended** to set an expiration date (1 to 3 years). Why?

- If your key is compromised and you lose your revocation certificate, it will eventually expire on its own
- It proves that the key is actively maintained
- You can always extend the expiration before it runs out

```bash
# Extend the expiration of an existing key
gpg --edit-key alice@example.com
gpg> expire
# Choose a new expiration date
gpg> save
```

## List and inspect your keys {#list}

### List public keys

```bash
gpg --list-keys
```

```
/home/alice/.gnupg/pubring.kbx
--------------------------------
pub   ed25519 2025-02-07 [SC]
      3AA5C343B0D24DF12E890C726E4F9B11A8475F3D
uid           [ultimate] Alice Dupont <alice@example.com>
sub   cv25519 2025-02-07 [E]
```

Reading the output:

| Element               | Meaning                                            |
| --------------------- | -------------------------------------------------- |
| `pub`                 | Primary public key                                 |
| `ed25519`             | Algorithm used                                     |
| `2025-02-07`          | Creation date                                      |
| `[SC]`                | Capabilities: **S**ign + **C**ertify               |
| `3AA5C343...A8475F3D` | Full fingerprint (40 characters)                   |
| `uid [ultimate]`      | Identity, maximum trust level (it is your own key) |
| `sub cv25519 [E]`     | Encryption subkey (**E**ncrypt)                    |

### List private keys

```bash
gpg --list-secret-keys --keyid-format=long
```

```
/home/alice/.gnupg/pubring.kbx
--------------------------------
sec   ed25519/6E4F9B11A8475F3D 2025-02-07 [SC]
      3AA5C343B0D24DF12E890C726E4F9B11A8475F3D
uid                 [ultimate] Alice Dupont <alice@example.com>
ssb   cv25519/XXXXXXXXXXXXXXXX 2025-02-07 [E]
```

- `sec` = **sec**ret key (primary private key)
- `ssb` = **s**ecret **s**u**b**key (private subkey)
- `6E4F9B11A8475F3D` = long Key ID (last 16 characters of the fingerprint)

> This **Key ID** is what you will use to configure Git (`user.signingkey`).

## Subkeys {#subkeys}

Your primary key (master key) has the **Sign** and **Certify** capabilities. The automatically generated subkey handles encryption (**Encrypt**).

### Why use subkeys?

- **Security** — If a subkey is compromised, you can revoke it without losing your primary key and your whole chain of trust
- **Separation of uses** — One subkey per machine or per purpose
- **Offline primary key** — You can store your primary key on a disconnected medium and only use the subkeys day to day

### Add a signing subkey

```bash
gpg --edit-key alice@example.com
gpg> addkey
# Select: (10) ECC (sign only)
# Select: Curve 25519
# Set expiration
gpg> save
```

## Edit a key {#edit}

The `gpg --edit-key` command opens an interactive mode to modify an existing key:

```bash
gpg --edit-key alice@example.com
```

### Available commands

| Command  | Action                            |
| -------- | --------------------------------- |
| `expire` | Change the expiration date        |
| `adduid` | Add a new identity (name + email) |
| `deluid` | Delete an identity                |
| `addkey` | Add a subkey                      |
| `trust`  | Set the trust level               |
| `passwd` | Change the passphrase             |
| `save`   | Save and quit                     |
| `quit`   | Quit without saving               |

### Add a secondary email

```bash
gpg --edit-key alice@example.com
gpg> adduid
Real name: Alice Dupont
Email address: other@email.com
Comment:
gpg> save
```

Useful if you use several email addresses on GitHub or other platforms.

## Delete a key {#delete}

### Delete a public key

```bash
gpg --delete-key alice@example.com
```

### Delete a private key

```bash
gpg --delete-secret-key alice@example.com
```

### Delete both at once

```bash
gpg --delete-secret-and-public-key alice@example.com
```

> **Warning**: Deleting a private key is **irreversible**. Make sure you have a backup or a revocation certificate before deleting. If other people use your public key, **revoke** it instead of deleting it (see [Advanced usage](/en/help/gpg/advanced)).

## Going further {#next}

- [Signing your commits](/en/help/gpg/signing) — use your key to sign your Git commits
- [Hardware keys](/en/help/gpg/hardware) — store your keys on a Yubikey or Nitrokey
- [GitHub integration](/en/help/gpg/github) — add your public key to GitHub
- [Advanced usage](/en/help/gpg/advanced) — export, import, revocation and encryption
