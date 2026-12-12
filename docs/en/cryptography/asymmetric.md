---
title: Asymmetric Encryption
description: Public-key and private-key cryptography — principle, RSA and elliptic curve algorithms, signing and encryption.
---

## Asymmetric cryptography {#intro}

Asymmetric cryptography (or **public-key cryptography**) rests on a revolutionary idea: instead of a single shared key, each person has **two keys** that are mathematically linked.

- The **public key** — You give it to everyone. It is public, like your email address.
- The **private key** — You keep it secret, like your password. It never leaves your machine.

These two keys work in tandem: what is encrypted with one can only be decrypted with the other.

### Why two keys? {#why}

[Symmetric encryption](/en/help/cryptography/symmetric) has a problem: you have to share the secret key. With asymmetric cryptography, this problem disappears — you only have to share your public key, which everyone can see without risk.

```
          SYMMETRIC                                ASYMMETRIC
          ─────────                                ──────────

   Alice and Bob must first                Alice publishes her public key.
   agree on a common                       Bob uses it to encrypt.
   secret key.                             Only Alice can decrypt
                                           (with her private key).

       🔑 ← same key → 🔑                    🔓 public key (open)
                                             🔑 private key (secret)
```

## Encryption {#encryption}

To send a confidential message to someone, you encrypt with **their public key**. Only they can decrypt it with **their private key**.

```
   SENDER (Bob)                               RECIPIENT (Alice)
   ────────────                               ─────────────────

    ┌───────────┐         Encryption            ┌───────────┐
    │ Plaintext │ ────  + Alice's       ──────> │ Encrypted │
    │  message  │         public key            │  message  │
    └───────────┘                               └─────┬─────┘
                                                      │
                                                 Alice's
                                                private key
                                                      │
                                                ┌─────┴─────┐
                                                │ Plaintext │
                                                │  message  │
                                                └───────────┘
```

**Properties:**

- Only Alice can read the message (confidentiality)
- Even Bob cannot decrypt his own message once it is encrypted
- If Eve intercepts the encrypted message, she can do nothing with it without Alice's private key

## Digital signature {#signing}

To prove that you are the author of a message, you sign with **your private key**. Anyone can verify your signature with **your public key**.

```
   AUTHOR (Alice)                             VERIFIER (Bob)
   ──────────────                             ──────────────

    ┌──────────┐           Signature             ┌───────────┐
    │ Message  │ ──────  + Alice's     ───────>  │  Message  │
    │          │          private key            │ + signat. │
    └──────────┘        = signature              └─────┬─────┘
                                                       │
                                                 Alice's
                                                public key
                                                       │
                                                 ✓ Authentic
                                              or   ✗ Modified / Fake
```

**Properties:**

- The message is **not** encrypted — everyone can read it
- The signature proves that the message comes from Alice (authentication)
- If the message was modified after signing, verification fails (integrity)

> **Concrete application**: This is exactly what GPG does when you [sign your Git commits](/en/help/gpg/signing). Your private key signs the commit, and GitHub verifies the signature with your public key to display the "Verified" badge.

## Signature + encryption {#both}

You can combine both operations to get confidentiality **and** authentication:

```
              Alice                                           Bob
              ─────                                           ───

   1. Signs with her private key
   2. Encrypts with Bob's              ────>     3. Decrypts with his private key
      public key                                 4. Verifies the signature with
                                                    Alice's public key

   Result: only Bob can read the message, and he knows it really comes from Alice.
```

## Algorithms {#algorithms}

| Algorithm   | Mathematical basis            | Typical key size | Speed     | Main use                       |
| ----------- | ----------------------------- | ---------------- | --------- | ------------------------------ |
| **RSA**     | Factoring large prime numbers | 2048-4096 bits   | Slow      | TLS, encryption, signatures    |
| **DSA**     | Discrete logarithm            | 2048-3072 bits   | Medium    | Deprecated (replaced by ECDSA) |
| **ECDSA**   | Elliptic curves               | 256-384 bits     | Fast      | TLS, Bitcoin, signatures       |
| **ed25519** | Edwards curve 25519           | 256 bits         | Very fast | SSH, GPG, modern signatures    |
| **X25519**  | Curve25519                    | 256 bits         | Very fast | Key exchange (TLS, WireGuard)  |
| **cv25519** | Curve25519                    | 256 bits         | Very fast | Encryption (GPG)               |

### RSA {#rsa}

Invented in 1977 by Rivest, Shamir and Adleman, RSA is the oldest public-key algorithm still in use. It relies on the difficulty of factoring the product of two large prime numbers.

```
   Public key  = (n, e)     where n = p × q   (p and q are prime)
   Private key = (n, d)     d is the modular inverse of e

   Encrypt:  c = m^e mod n
   Decrypt:  m = c^d mod n
```

RSA is secure as long as factoring `n` remains hard. With today's computers, keys of at least **2048 bits** are needed (3072 bits recommended).

> **Limitation**: RSA keys are large. An RSA-4096 key is 512 bytes, compared with 32 bytes for an ed25519 key.

### Elliptic curves (ECC) {#ecc}

Elliptic curve cryptography (ECC) uses the geometric properties of elliptic curves over finite fields. It offers the same level of security as RSA with much shorter keys.

```
   We pick a point P on an elliptic curve.
   We multiply it by a secret number k to get Q.

           private key (k)
                 │
                 ▼
      P  ────  k × P  ────>  Q
   (known)              (public key)

   P → Q: easy (scalar multiplication)
   Q → k: practically impossible (discrete logarithm)
```

**ed25519** is the recommended elliptic curve algorithm for signatures (SSH, GPG). It is:

- **Fast** — Very efficient signing and verification
- **Secure** — No known attack, resistant to side-channel attacks
- **Compact** — 32-byte key, 64-byte signature

```bash
# Generate an ed25519 SSH key
ssh-keygen -t ed25519 -C "git@sylvain.sh"

# Generate an ed25519 GPG key
gpg --quick-gen-key "20syldev <git@sylvain.sh>" ed25519
```

### Key size comparison {#key-sizes}

For the same level of security:

| Security (bits) | RSA         | ECC (ed25519/ECDSA) | AES (symmetric) |
| --------------- | ----------- | ------------------- | --------------- |
| 128 bits        | 3,072 bits  | 256 bits            | 128 bits        |
| 192 bits        | 7,680 bits  | 384 bits            | 192 bits        |
| 256 bits        | 15,360 bits | 512 bits            | 256 bits        |

A **256-bit ed25519** key offers as much security as a **3,072-bit RSA** key. This is why ECC keys are preferred today.

> **Post-quantum**: RSA and ECC will both be vulnerable to quantum computers (Shor's algorithm). NIST standardized new resistant algorithms in 2024 (ML-KEM, ML-DSA), but they are not yet widely deployed.

## In practice {#practice}

Public/private key pairs are used everywhere:

### SSH keys {#ssh-keys}

```bash
# Generate a key pair
ssh-keygen -t ed25519

# View public key (to share)
cat ~/.ssh/id_ed25519.pub

# Private key (never share!)
# ~/.ssh/id_ed25519
```

The public key is copied to the remote server. When you connect, the server verifies that you own the matching private key — without ever seeing it.

→ See [Managing SSH keys](/en/help/ssh/keys) for the complete guide.

### GPG keys {#gpg-keys}

```bash
# Generate a key pair
gpg --full-gen-key

# List public keys
gpg --list-keys

# Export public key (to share)
gpg --armor --export git@sylvain.sh

# Private key stays in ~/.gnupg/
```

The public key is published on GitHub or a key server. It lets anyone verify your signatures.

→ See [Generating GPG keys](/en/help/gpg/keys) for the complete guide.

### TLS certificates {#tls-keys}

HTTPS sites also use a key pair. The TLS certificate contains the server's public key, signed by a certificate authority.

→ See [Certificates and PKI](/en/help/cryptography/certificates) to understand the chain of trust.

## Going further {#next}

- [Hash functions](/en/help/cryptography/hashing) — an essential complement to digital signatures
- [Digital signatures](/en/help/cryptography/signatures) — how hashing and asymmetric cryptography combine
- [Signing your Git commits](/en/help/gpg/signing) — a concrete application with GPG
- [Managing SSH keys](/en/help/ssh/keys) — SSH key pairs in practice
- [Managing GPG keys](/en/help/gpg/keys) — GPG key pairs in practice
