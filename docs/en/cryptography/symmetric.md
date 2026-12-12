---
title: Symmetric Encryption
description: How symmetric encryption works, the AES and ChaCha20 algorithms, modes of operation and concrete use cases.
---

## How symmetric encryption works {#intro}

Symmetric encryption is the oldest and most intuitive type of cryptography: **a single key** is used both to encrypt and to decrypt the data.

```
      ALICE                                                 BOB
      ─────                                                 ───

  ┌────────────┐          Shared secret key            ┌───────────┐
  │ Plaintext  │  ──────       same key       ──────>  │ Encrypted │
  │  message   │          = encrypted message          │  message  │
  └────────────┘                                       └─────┬─────┘
                                                             │
                                                         same key
                                                             │
                                                       ┌─────┴─────┐
                                                       │ Plaintext │
                                                       │  message  │
                                                       └───────────┘
```

It is like a safe with a single key: the person who locks it and the person who unlocks it use the same key. Simple, fast, efficient — but you need a secure way to share that key.

## Main algorithms {#algorithms}

| Algorithm    | Type             | Key size    | Status      | Use                          |
| ------------ | ---------------- | ----------- | ----------- | ---------------------------- |
| **AES-128**  | Block (128 bits) | 128 bits    | Recommended | Universal standard           |
| **AES-256**  | Block (128 bits) | 256 bits    | Recommended | Sensitive data, post-quantum |
| **ChaCha20** | Stream           | 256 bits    | Recommended | Mobile, TLS 1.3, WireGuard   |
| **3DES**     | Block (64 bits)  | 168 bits    | Deprecated  | Legacy systems only          |
| **Blowfish** | Block (64 bits)  | 32-448 bits | Obsolete    | Replaced by AES              |
| **DES**      | Block (64 bits)  | 56 bits     | Broken      | Do not use                   |

### AES (Advanced Encryption Standard) {#aes}

AES has been **the** symmetric encryption standard since 2001, adopted by NIST after an international competition. It is used everywhere: HTTPS, SSH, VPNs, disk encryption, password managers.

- **Block cipher**: processes data in 128-bit blocks
- **Three key sizes**: 128, 192 or 256 bits
- **Hardware acceleration**: most modern processors have dedicated AES-NI instructions

```bash
# Encrypt a file with AES-256
gpg --symmetric --cipher-algo AES256 fichier.txt

# OpenSSL equivalent
openssl enc -aes-256-cbc -salt -in fichier.txt -out fichier.enc
```

### ChaCha20 {#chacha20}

ChaCha20 is a **stream cipher** designed by Daniel J. Bernstein. Combined with Poly1305 (authentication), it forms **ChaCha20-Poly1305**, used by:

- **TLS 1.3** — An alternative to AES-GCM, especially on mobile
- **WireGuard** — A modern VPN that uses it exclusively
- **SSH** — `chacha20-poly1305@openssh.com` is one of the most widely used ciphers

Its advantage: it is very fast on devices **without** AES hardware acceleration (smartphones, embedded devices).

## Modes of operation {#modes}

A block algorithm like AES encrypts one block at a time (128 bits = 16 bytes). To encrypt longer data, you use a **mode of operation** that defines how to chain the blocks.

| Mode    | Full name             | Security  | Authenticated | Recommended use            |
| ------- | --------------------- | --------- | ------------- | -------------------------- |
| **ECB** | Electronic Codebook   | Dangerous | No            | Never                      |
| **CBC** | Cipher Block Chaining | Decent    | No            | Legacy, with HMAC          |
| **CTR** | Counter               | Good      | No            | With a separate HMAC       |
| **GCM** | Galois/Counter Mode   | Excellent | Yes           | Modern standard (TLS, SSH) |

### Why ECB is dangerous {#ecb}

In ECB mode, each block is encrypted independently. Two identical plaintext blocks produce two identical encrypted blocks, which reveals patterns in the data:

```
   ECB mode (dangerous)             CBC/GCM mode (safe)
   ────────────────────             ───────────────────

   Block A ──> Encrypted X          Block A ──> Encrypted X
   Block B ──> Encrypted Y          Block B ──> Encrypted Z  (different!)
   Block A ──> Encrypted X (same!)  Block A ──> Encrypted W  (different!)
   Block C ──> Encrypted Z          Block C ──> Encrypted V

   Patterns are visible             No visible patterns
```

> **Golden rule**: Always use **AES-GCM** or **ChaCha20-Poly1305**. They provide both encryption and authentication (AEAD — Authenticated Encryption with Associated Data).

## The key exchange problem {#key-exchange}

Symmetric encryption has a fundamental problem: **how do you share the secret key securely?**

```
        Alice                                                Bob
        ─────                                                ───

   "I have a secret to tell you"
   "But first, we need to share a key..."

   ┌─────────────┐              Internet               ┌─────────────┐
   │ Secret key  │  ────────  insecure channel ─────>  │     ???     │
   └─────────────┘           (can be spied on!)        └─────────────┘

   If Eve intercepts the key, she can decrypt everything.
```

Three solutions exist:

1. **Physical exchange** — Meet in person (not practical on the Internet)
2. **Diffie-Hellman** — A mathematical protocol that lets two parties create a shared secret over an insecure channel, without ever transmitting the secret itself
3. **Asymmetric cryptography** — Use a public/private key pair to encrypt and transmit the symmetric key

This limitation is what motivated the invention of [asymmetric cryptography](/en/help/cryptography/asymmetric) in 1976.

> **In practice**: Modern protocols (TLS, SSH) use asymmetric cryptography only to exchange a symmetric key, then encrypt all the data with that symmetric key — the best of both worlds.

## Use cases {#usecases}

- **Disk encryption** — LUKS (Linux), FileVault (macOS) and BitLocker (Windows) use AES-256 to protect the entire disk.
- **VPN** — [WireGuard](/en/help/networking/vpn/#wireguard) uses ChaCha20-Poly1305, OpenVPN uses AES-256-GCM.
- **HTTPS** — After the TLS handshake (asymmetric), all data is encrypted with AES-GCM or ChaCha20-Poly1305.
- **SSH** — SSH sessions encrypt data with `chacha20-poly1305` or `aes256-gcm`.
- **File encryption** — `gpg --symmetric` uses AES-256 to encrypt a file with a passphrase (see [Advanced GPG](/en/help/gpg/advanced)).
- **Databases** — Encryption at rest protects stored data.

## Going further {#next}

- [Asymmetric encryption](/en/help/cryptography/asymmetric) — solve the key exchange problem with a key pair
- [Hash functions](/en/help/cryptography/hashing) — verify data integrity
- [Advanced GPG](/en/help/gpg/advanced) — symmetric encryption with GPG in practice
