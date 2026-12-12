---
title: Introduction to GPG
description: An overview of GPG, asymmetric cryptography concepts, use cases and essential terminology.
---

## What is GPG? {#intro}

**GnuPG** (GNU Privacy Guard, abbreviated **GPG**) is a free cryptography tool that implements the **OpenPGP** standard (RFC 4880). It lets you sign, encrypt and verify data — from source code to emails to sensitive files.

GPG is used daily by millions of developers to prove the authenticity of their commits on GitHub, sign software packages or encrypt communications.

### Asymmetric cryptography

GPG relies on **asymmetric cryptography**: each user has a key pair that is mathematically linked.

Imagine a special padlock:

- The **public key** is the open padlock that you hand out to everyone. Anyone can use it to lock (encrypt) a message or verify your signature.
- The **private key** is the only key that opens this padlock. You keep it secret on your machine.

```
    You                                           Recipient
    ───                                           ─────────
 Private key (secret)                      Your public key (shared)
     │                                                 │
     ├──  Sign        ────────────────────────>    Verify ✓
     │                                                 │
     └──  Decrypt     <────────────────────────     Encrypt
```

What is encrypted with the public key can only be decrypted with the private key, and vice versa. This principle is what makes signing and encryption possible.

### Use cases

- **Sign your Git commits** — Prove that you are the one who wrote the code. GitHub shows a "Verified" badge next to each signed commit.
- **Sign packages and releases** — Package managers (APT, RPM) use GPG to verify the integrity of software.
- **Sign official documents** — Some organizations require a GPG signature (e.g. signing the Ubuntu Code of Conduct with `gpg --clearsign`).
- **Encrypt files** — Protect sensitive files (API keys, backups, confidential documents).
- **Encrypt emails** — Send messages that only the recipient can read (with clients such as Thunderbird + Enigmail).

### GPG vs SSH

Both use asymmetric cryptography, but for different purposes:

| Criterion              | GPG                                 | SSH                               |
| ---------------------- | ----------------------------------- | --------------------------------- |
| Main use               | Signing and encryption              | Authentication and secure tunnels |
| Key format             | OpenPGP (with identity, expiration) | Raw key (no metadata)             |
| Identity               | Tied to a name + email (UID)        | No built-in identity              |
| Expiration             | Configurable (recommended)          | No native mechanism               |
| Revocation             | Dedicated revocation certificate    | Remove the key from the server    |
| Signing commits        | ✓ Standard and recognized by GitHub | ✓ Supported since Git 2.34        |
| Encrypting files       | ✓ Native                            | ✗ Not designed for it             |
| Connecting to a server | ✗ Not designed for it               | ✓ Standard                        |

> **In short**: SSH is for **connecting** to remote machines. GPG is for **proving your identity** and **protecting data**. The two are complementary.

## Terminology {#terms}

| Term              | Definition                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Public key**    | The part of your key that you share. Used to verify your signatures and to encrypt messages for you.                     |
| **Private key**   | The secret part that you never share. Used to sign and decrypt.                                                          |
| **Key pair**      | The public key + private key set.                                                                                        |
| **UID** (User ID) | The identity tied to your key: name + email (e.g. `Alice <alice@example.com>`).                                          |
| **Fingerprint**   | The unique identifier of your key, 40 hexadecimal characters (e.g. `3AA5 C343 B0D2 4DF1 2E89 0C72 6E4F 9B11 A847 5F3D`). |
| **Key ID**        | The last 8 or 16 characters of the fingerprint, often used as a shortcut.                                                |
| **Keyring**       | The keyring stored in `~/.gnupg/`. Contains your keys and other people's keys.                                           |
| **Subkey**        | A secondary key attached to your primary key. Lets you separate uses (signing, encryption).                              |
| **Revocation**    | A public statement that a key is no longer valid (compromised, lost, replaced).                                          |
| **Keyserver**     | A public directory where keys are published and retrieved (e.g. `hkps://keyserver.ubuntu.com`).                          |
| **Web of Trust**  | A decentralized trust model where users sign each other's keys to validate them.                                         |

## How does it work? {#how}

### Signing and verification

```
     AUTHOR                                  VERIFIER
     ──────                                  ────────

  ┌───────────┐        Signature             ┌─────────────┐
  │   File    │ ────  + private key ──────>  │    File     │
  │           │       = signature            │ + signature │
  └───────────┘                              └──────┬──────┘
                                                    │
                                         author's public key
                                                    │
                                              ✓ Authentic
                                          or  ✗ Modified / Fake
```

The signature proves two things:

1. **Authenticity** — The file really comes from the author (only they have the private key).
2. **Integrity** — The file has not been modified since it was signed.

### Encryption and decryption

```
    SENDER                                       RECIPIENT
    ──────                                       ─────────

  ┌────────────┐          Encryption             ┌───────────┐
  │ Plaintext  │  ─────  + public key  ──────>   │ Encrypted │
  │  message   │         of the recipient        │  message  │
  └────────────┘                                 └─────┬─────┘
                                                       │
                                           recipient's private key
                                                       │
                                                 ┌─────┴──────┐
                                                 │ Plaintext  │
                                                 │  message   │
                                                 └────────────┘
```

Only the recipient can decrypt the message, because only they have their private key.

## Going further {#next}

- [Installation](/en/help/gpg/installation) — install GPG on your OS
- [Key generation](/en/help/gpg/keys) — create and manage your GPG keys
- [Signing your commits](/en/help/gpg/signing) — configure Git for automatic signing
