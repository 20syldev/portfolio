---
title: Cryptographic Vulnerabilities
description: Common implementation mistakes, known attacks and real-world cases — WEP, Heartbleed, padding oracle, timing attacks.
---

## Introduction {#intro}

Modern cryptographic algorithms are mathematically sound — nobody breaks AES-256 or ChaCha20 by brute force. Yet the vast majority of real-world attacks do not target the math, but the **implementation**: a reused IV, an error message that says too much, a response time that varies.

Understanding these vulnerabilities is essential to write secure code and choose the right tools.

## IV and nonce reuse {#iv-reuse}

An **IV** (initialization vector) or **nonce** (number used once) is a unique value added to the encryption to guarantee that the same message encrypted twice produces a different result. If this value is reused, the consequences are catastrophic.

### AES-CTR — plaintext leakage {#ctr-reuse}

In CTR mode, encryption works by XORing the key stream with the plaintext. If the same nonce is reused with the same key, the key stream is identical — and a simple XOR between the two ciphertexts reveals the XOR of the plaintexts:

```
Normal encryption:
C₁ = P₁ ⊕ KeyStream(nonce, key)
C₂ = P₂ ⊕ KeyStream(nonce, key)    ← same nonce!

Attack:
C₁ ⊕ C₂ = P₁ ⊕ P₂                  ← the plaintexts are linked
```

With frequency analysis or known plaintext, an attacker can recover both messages.

### AES-GCM — broken authentication {#gcm-reuse}

In GCM mode, nonce reuse is even worse: it not only allows recovering the plaintexts, but also **forging the authentication tag**. The attacker can then modify encrypted messages without detection.

### WEP — the historical example {#wep}

The WEP protocol (Wi-Fi, 1997) used an IV of only **24 bits**, or about 16 million possible values. On a busy network, IVs were reused within minutes. Combined with the RC4 (stream) cipher, this made it possible to completely break the key by capturing enough packets.

> **Prevention**: use sufficiently long nonces (96 bits minimum), counters, or algorithms that handle nonces safely like XChaCha20 (192-bit nonce, practically impossible to reuse by accident).

## Padding oracle {#padding-oracle}

### PKCS#7 padding {#pkcs7}

In CBC mode, data must be a multiple of the block size (16 bytes for AES). **PKCS#7 padding** fills the last block: if 3 bytes are missing, `03 03 03` is added.

### The attack {#padding-attack}

A **padding oracle** exists when a server reveals — through an error message, a different HTTP code or a response time — whether the padding of a decrypted message is valid or not. By exploiting this information, an attacker can decrypt a whole message **without knowing the key**, byte by byte, by modifying the ciphertext and observing the response.

### POODLE (2014) {#poodle}

The POODLE attack targeted SSLv3, which used CBC with non-deterministic padding. An attacker could force a browser to downgrade from TLS to SSLv3 (downgrade attack), then exploit the padding oracle to decrypt HTTPS session cookies.

> **Prevention**: use AEAD modes (GCM, ChaCha20-Poly1305) that provide encryption and authentication at the same time. Never reveal details about decryption errors — return a generic message.

## Side-channel attacks {#side-channel}

**Side-channel attacks** do not exploit the algorithm itself, but physical information that leaks during execution: computation time, power consumption, electromagnetic emissions.

### Timing attacks {#timing}

The most common attack in software. If the comparison of a secret stops as soon as one byte differs, the response time reveals how many bytes are correct:

```python
# Vulnerable: early return leaks timing information
def check_password(input, stored):
    for i in range(len(input)):
        if input[i] != stored[i]:
            return False
    return True

# Secure: constant-time comparison
import hmac
def check_password(input, stored):
    return hmac.compare_digest(input, stored)
```

The vulnerable version returns faster if the first byte is wrong. By precisely measuring the response time, an attacker can guess the secret byte by byte.

### Other side channels {#other-channels}

- **Cache timing** — Accessing the processor's cache memory is faster than accessing main memory. By measuring access times, an attacker can deduce which data was used (Flush+Reload attacks, Spectre).
- **Power analysis** — On embedded hardware (smart cards), power consumption varies depending on the operations performed, revealing key bits.

> **Prevention**: use **constant-time** implementations, specialized libraries (libsodium, BoringSSL), and avoid conditional branches that depend on secret data.

## Famous real-world cases {#real-world}

| Year | Vulnerability | Cause                     | Impact                        |
| ---- | ------------- | ------------------------- | ----------------------------- |
| 2001 | WEP cracking  | Reused 24-bit IV          | Wi-Fi broken in minutes       |
| 2011 | BEAST         | CBC in TLS 1.0            | Partial HTTPS decryption      |
| 2014 | Heartbleed    | OpenSSL buffer over-read  | Server private key leakage    |
| 2014 | POODLE        | SSLv3 padding oracle      | HTTPS session decryption      |
| 2017 | SHAttered     | SHA-1 collision           | Two different PDFs, same hash |
| 2017 | KRACK         | WPA2 nonce reinstallation | Wi-Fi traffic decryption      |
| 2019 | Dragonblood   | WPA3 side channel         | Wi-Fi password recovery       |

Each of these vulnerabilities had a major impact and forced protocol updates worldwide.

## Heartbleed in detail {#heartbleed}

Heartbleed (CVE-2014-0160) is one of the most serious vulnerabilities in the history of the Internet. It affected **OpenSSL**, the library used by about two thirds of web servers.

### The mechanism {#heartbleed-mechanism}

The TLS **Heartbeat** extension keeps a connection alive: the client sends a message with a payload and its length, and the server sends back the same payload. The bug: OpenSSL did not check that the declared length matched the actual length of the payload.

```
Client                         Server
  │    Heartbeat: "hello" (5)     │
  │  ──────────────────────────>  │
  │                               │  Reads 5 bytes, sends back "hello" ✓
  │  <──────────────────────────  │
  │                               │
  │    Heartbeat: "hi" (65535)    │    ← lying length!
  │  ──────────────────────────>  │
  │                               │  Reads 65535 bytes of memory!
  │  <──────────────────────────  │  "hi" + private keys + passwords...
```

### What leaked {#heartbleed-leak}

The server sent back up to **64 KB** of memory adjacent to the buffer, which could contain:

- **TLS private keys** of the server — allowing decryption of all past and future traffic
- **Session cookies** — allowing login as another user
- **Passwords** in transit — sent by other users at the same moment

The fix was simple: check that the declared length does not exceed the actual size of the payload. But the damage was done — all affected servers had to revoke and regenerate their TLS certificates.

## Best practices {#best-practices}

- **Use proven libraries** (OpenSSL, libsodium, BoringSSL) — never implement your own cryptography
- **Use AEAD modes** (AES-GCM, ChaCha20-Poly1305) instead of CBC alone
- **Never reuse an IV or a nonce** with the same key
- **Constant-time comparisons** for any secret (passwords, tokens, HMAC)
- **Keep libraries up to date** — security patches are critical
- **Prefer modern protocols** — TLS 1.3, WPA3, SSH with recent algorithms
- **Do not reveal error information** — a generic message for any decryption error

## Going further {#next}

- [Symmetric encryption](/en/help/cryptography/symmetric) — AES, modes of operation
- [Hash functions](/en/help/cryptography/hashing) — SHA-256, collisions
- [Hash cracking](/en/help/hacking/hashing) — practical attacks on hashes
