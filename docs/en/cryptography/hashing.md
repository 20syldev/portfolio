---
title: Hash Functions
description: Cryptographic hash functions — SHA-256, SHA-512, principles, properties, uses and how they differ from encryption.
---

## Hash function {#intro}

A **cryptographic hash function** turns any piece of data (a file, a password, a Git commit) into a fixed-size fingerprint called a **hash** or **digest**.

```
   Input (variable size)                            Output (fixed size)
   ─────────────────────                            ───────────────────

   "Hello"             ───────>  SHA-256  ───────>  185f8db3...1969 (64 hex = 256 bits)
   "Hello world"       ───────>  SHA-256  ───────>  64ec88ca...7f3c (64 hex = 256 bits)
   4 GB file           ───────>  SHA-256  ───────>  9c2a7d11...b8e5 (64 hex = 256 bits)
```

Whatever the size of the input, the hash is always the same length. And above all, it is **impossible** to recover the input from the hash.

### It is not encryption {#not-encryption}

A common mistake: confusing hashing with encryption. They are two fundamentally different things:

| Criterion         | Encryption              | Hashing                      |
| ----------------- | ----------------------- | ---------------------------- |
| **Reversible?**   | Yes (with the key)      | No (one-way)                 |
| **Key required?** | Yes                     | No                           |
| **Goal**          | Protect confidentiality | Verify integrity             |
| **Output size**   | Variable (≈ input size) | Fixed (256 bits for SHA-256) |
| **Example**       | AES, RSA                | SHA-256, BLAKE3              |

> **In short**: Encryption is a safe (you can open it and get the contents back). Hashing is a fingerprint (you cannot reconstruct the person from the fingerprint).

## Essential properties {#properties}

A good cryptographic hash function must have five properties:

### 1. Deterministic {#deterministic}

The same input **always** produces the same hash. No exceptions.

### 2. Fast to compute {#fast}

Computing the hash must be efficient, even for large files.

### 3. Avalanche effect {#avalanche}

A tiny change in the input produces a **completely different** hash:

```bash
echo -n "Hello" | sha256sum
# 185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969

echo -n "hello" | sha256sum
# 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
```

A single character changes (H → h), but the hash is radically different. It is impossible to guess the change from the hash.

### 4. Preimage resistance {#preimage}

Given a hash `h`, it is **practically impossible** to find a message `m` such that `hash(m) = h`. This is what makes hashing irreversible.

### 5. Collision resistance {#collision}

It is **practically impossible** to find two different messages `m1` and `m2` such that `hash(m1) = hash(m2)`. This is crucial for the security of digital signatures.

> **When a collision is found**: The algorithm is considered broken. This is what happened to MD5 (2004) and SHA-1 (2017, Google's SHAttered project).

## Algorithms {#algorithms}

| Algorithm   | Output size  | Status      | Use                                            |
| ----------- | ------------ | ----------- | ---------------------------------------------- |
| **MD5**     | 128 bits     | Broken      | No longer use for security                     |
| **SHA-1**   | 160 bits     | Deprecated  | Legacy (Git still uses it for commits)         |
| **SHA-256** | 256 bits     | Recommended | Standard: signatures, certificates, blockchain |
| **SHA-512** | 512 bits     | Recommended | When you want a larger security margin         |
| **SHA-3**   | 224-512 bits | Recommended | Alternative to SHA-2, different design         |
| **BLAKE3**  | 256 bits     | Recommended | Very fast, modern, parallelizable              |

### SHA-256 {#sha256}

SHA-256 (Secure Hash Algorithm, 256 bits) is the current standard. It belongs to the SHA-2 family, published by NIST in 2001.

```bash
# Hash a string
echo -n "Hello World" | sha256sum
# a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e

# Hash a file
sha256sum fichier.iso
# 9c2a7d11...b8e5  fichier.iso
```

### BLAKE3 {#blake3}

BLAKE3 is a recent algorithm (2020), extremely fast and parallelizable. It is used by modern tools such as `b3sum`:

```bash
# Install b3sum
cargo install b3sum

# Hash a file (much faster than sha256sum on large files)
b3sum fichier.iso
```

## Use cases {#usecases}

### Integrity verification {#integrity}

After downloading a file, you can verify that it was not corrupted or modified:

```bash
# Download a file and its checksum
wget https://example.com/ubuntu.iso
wget https://example.com/SHA256SUMS

# Verify integrity
sha256sum -c SHA256SUMS
# ubuntu.iso: OK
```

If the hash does not match, the file was modified — do not use it.

### Password storage {#passwords}

Passwords are **never** stored in plaintext in a database. Their hash is stored instead:

```
   Registration:
   "password123"  ──>  hash()  ──>  "a1b2c3d4..." (stored in the DB)

   Login:
   "password123"  ──>  hash()  ──>  "a1b2c3d4..."  ──>  compare with the DB ✓
```

To counter rainbow table attacks, a **salt** (a random value unique to each user) is added:

```
   hash("password123" + "unique_random_salt") = a totally different hash
```

Algorithms specialized for passwords (**bcrypt**, **argon2**, **scrypt**) are deliberately slow to make brute force attacks impractical.

### Git {#git}

Git uses SHA-1 to identify every object (commit, tree, blob):

```bash
# Show the SHA-1 hash of the last commit
git rev-parse HEAD
# a3f8c21e5b7d4c9f2e1a0b8c7d6e5f4a3b2c1d0e

# Create a repository using SHA-256 object names instead
git init --object-format=sha256
```

Each commit is identified by the hash of its contents. If a single byte changes, the hash changes — this is how Git detects modifications (see [Git internals](/en/help/git/internals) for details).

> **Note**: Git is gradually migrating to SHA-256 (SHA-1 has had known collisions since 2017) and has been able to create repositories in this format since version 2.29. But **there is no interoperability between a SHA-256 repository and a SHA-1 repository** — no clone, push or pull from one to the other — and forges like GitHub do not accept them yet. These repositories therefore remain confined to local use.

### Digital signatures {#digital-signatures}

[Digital signatures](/en/help/cryptography/signatures) use hashing as an intermediate step: you sign its hash, not the entire message. This is faster and produces a fixed-size signature.

## Going further {#next}

- [Digital signatures](/en/help/cryptography/signatures) — how hashing and the private key combine to sign
- [Asymmetric encryption](/en/help/cryptography/asymmetric) — public and private keys in detail
- [Certificates and PKI](/en/help/cryptography/certificates) — hashes in TLS certificates
- [Cryptographic vulnerabilities](/en/help/cryptography/vulnerabilities) — when hashing is poorly implemented
