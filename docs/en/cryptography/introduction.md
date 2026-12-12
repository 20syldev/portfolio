---
title: Introduction to Cryptography
description: Cryptography fundamentals, a condensed history, its role in modern security and an overview of the key concepts.
---

## What is cryptography? {#intro}

**Cryptography** (from the Greek _kryptós_ "hidden" and _graphein_ "to write") is the science of protecting information by making it unreadable to anyone who is not authorized to read it. It is at the heart of modern computer security.

Every time you log in to a website, send a message on Signal, sign a Git commit or connect to a server over SSH, cryptography is at work.

### The four pillars {#pillars}

Cryptography guarantees four fundamental properties:

| Pillar              | Description                                        | Concrete example                |
| ------------------- | -------------------------------------------------- | ------------------------------- |
| **Confidentiality** | Only the authorized recipient can read the message | Encrypting an email with GPG    |
| **Integrity**       | The message was not modified in transit            | Verifying a SHA-256 checksum    |
| **Authentication**  | The sender really is who they claim to be          | GPG signature on a Git commit   |
| **Non-repudiation** | The sender cannot deny having sent the message     | Digital signature on a contract |

> **Note**: Not every cryptographic system guarantees all four pillars. Encryption provides confidentiality, signing provides authentication and non-repudiation, hashing provides integrity.

## A brief history {#history}

| Era    | Advance                          | Principle                                           |
| ------ | -------------------------------- | --------------------------------------------------- |
| ~50 BC | Caesar cipher                    | Alphabet shift (simple substitution)                |
| 1467   | Vigenère cipher                  | Polyalphabetic substitution with a keyword          |
| 1918   | Enigma machine                   | Mechanical rotor encryption, broken by Alan Turing  |
| 1976   | Diffie-Hellman                   | First key exchange without a prior secure channel   |
| 1977   | RSA                              | First practical public-key algorithm                |
| 2001   | AES                              | Modern symmetric encryption standard (replaces DES) |
| 2005   | Elliptic curves (ed25519)        | Shorter, faster keys, as secure as RSA              |
| 2024   | Post-quantum cryptography (NIST) | New standards resistant to quantum computers        |

The major revolution came in **1976** with Diffie and Hellman: the idea that two parties can communicate securely **without ever sharing a secret beforehand**. This is the birth of asymmetric cryptography, also known as public-key cryptography.

## Types of cryptography {#types}

Modern cryptography relies on three complementary families:

```
                                   Cryptography
                                         │
            ┌────────────────────────────┼────────────────────────────┐
            │                            │                            │
        Symmetric                   Asymmetric                    Hashing
            │                            │                            │
      A single key to               Public key                    No key
   encrypt and decrypt              + private key              (one-way)
            │                            │                            │
       AES, ChaCha                  RSA, ed25519               SHA-256, BLAKE3
```

| Type           | Principle                                 | Speed     | Main use                           |
| -------------- | ----------------------------------------- | --------- | ---------------------------------- |
| **Symmetric**  | A single key, shared between both parties | Very fast | Encrypting large amounts of data   |
| **Asymmetric** | Public key / private key pair             | Slow      | Key exchange, signatures, identity |
| **Hashing**    | One-way function, no decryption           | Fast      | Integrity, passwords, checksums    |

> **In practice**: Modern systems combine all three. For example, HTTPS uses asymmetric cryptography for key exchange, symmetric cryptography to encrypt the data, and hashing to verify integrity.

## Cryptography in everyday life {#daily}

You use cryptography without knowing it, dozens of times a day:

- **HTTPS** — Every visit to an `https://` site uses TLS: asymmetric key exchange, then symmetric encryption.
- **SSH** — Connecting to a remote server uses a public/private key pair for authentication.
- **GPG** — Signing your Git commits to prove the authenticity of the code with a [GPG signature](/en/help/gpg/signing).
- **Encrypted messaging** — Signal and WhatsApp (Signal protocol) encrypt every message end to end.
- **Disk encryption** — LUKS (Linux), FileVault (macOS) and BitLocker (Windows) protect data at rest.
- **Password managers** — Bitwarden and KeePass encrypt your vault with AES-256.
- **Wi-Fi** — WPA3 uses encryption to protect wireless communications.

## Going further {#next}

- [Symmetric encryption](/en/help/cryptography/symmetric) — one key for everything, the foundation of fast encryption
- [Asymmetric encryption](/en/help/cryptography/asymmetric) — public key and private key, the core of this documentation
- [Hash functions](/en/help/cryptography/hashing) — verify integrity without encrypting
