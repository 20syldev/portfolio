---
title: Digital Signatures
description: How digital signatures work, the signing and verification process, and concrete applications with GPG and SSH.
---

## The digital signature {#intro}

A **digital signature** is the electronic equivalent of a handwritten signature, but infinitely more secure. It combines two concepts covered earlier:

- [Hashing](/en/help/cryptography/hashing) — to create a unique fingerprint of the message
- [Asymmetric cryptography](/en/help/cryptography/asymmetric) — to bind that fingerprint to your identity

A digital signature guarantees three things:

| Guarantee           | Description                                                           |
| ------------------- | --------------------------------------------------------------------- |
| **Authentication**  | The message really comes from the stated author                       |
| **Integrity**       | The message has not been modified since it was signed                 |
| **Non-repudiation** | The author cannot deny having signed (only they hold the private key) |

## How does it work? {#how}

### Step by step {#steps}

The signing process takes place in two phases:

**Phase 1 — Signing (by the author)**

```
       AUTHOR
       ──────

   ┌────────────┐
   │  Original  │  ────┐
   │  message   │      │
   └────────────┘      ▼
                  ┌────────┐
                  │  Hash  │  ──>  fingerprint (e.g. SHA-256)
                  │  (SHA) │       "a3f8c21e..."
                  └────────┘
                       │
                       ▼
            ┌────────────────────┐
            │  Encrypt the hash  │  ──>  SIGNATURE
            │  with private key  │       "x7k9m2p4..."
            └────────────────────┘

   Result sent: Original message + Signature
```

**Phase 2 — Verification (by the recipient)**

```
   VERIFIER
   ────────

   ┌───────────┐                            ┌───────────┐
   │  Message  │  ────>  Hash (SHA)  ────>  │   Hash    │
   │ received  │                            │ computed  │───┐
   └───────────┘                            └───────────┘   │
                                                            │  Compare
   ┌───────────┐                            ┌────────────┐  │
   │ Signature │  ────>  Decrypt     ────>  │    Hash    │──┘
   │ received  │      with the author's     │  original  │
   └───────────┘        public key          └────────────┘

                                         ✓ Identical = Valid signature
                                         ✗ Different = Forged or corrupted
```

> **Why hash first?** Encrypting an entire message with an asymmetric key would be very slow. By hashing first, you get a fixed-size fingerprint (256 bits for SHA-256) that is quick to encrypt. The signature is always the same size, whatever the message.

## Signing vs encryption {#vs-encryption}

Signing and encryption both use key pairs, but in opposite directions:

| Criterion           | Signing                      | Encryption                      |
| ------------------- | ---------------------------- | ------------------------------- |
| **Key used**        | The author's **private** key | The recipient's **public** key  |
| **Verification**    | The author's **public** key  | The recipient's **private** key |
| **Confidentiality** | No (the message is readable) | Yes (the message is unreadable) |
| **Authentication**  | Yes (proves identity)        | No (anyone can encrypt)         |
| **Integrity**       | Yes (detects modifications)  | Depends on the mode (AEAD)      |

```
   SIGNING                                   ENCRYPTING
   ───────                                   ──────────

   Private key ──> sign                     Public key ──> encrypt
   Public key ──> verify                    Private key ──> decrypt

   Everyone can verify                      Only the recipient can read
   Only one can sign                        Everyone can encrypt
```

## Practical applications {#applications}

### Signing Git commits {#git-signing}

This is the most common application for a developer. GPG signs each commit with your private key, and GitHub verifies the signature with your public key.

```bash
# Sign a commit
git commit -S -m "MINOR: app: Add feature"

# Verify a commit signature
git verify-commit HEAD
```

```
gpg: Signature made Fri 07 Feb 2025 10:30:00 AM CET
gpg:                using EDDSA key 5FBB894614830FC9687C90D5850ECFDDBC39312E
gpg: Good signature from "20syldev <git@sylvain.sh>" [ultimate]
```

→ See the complete guide: [Signing your Git commits with GPG](/en/help/gpg/signing)

### Signing tags and releases {#tags}

Signed tags guarantee the authenticity of releases:

```bash
# Create a signed tag
git tag -s v1.0.0 -m "Release 1.0.0"

# Verify a signed tag
git verify-tag v1.0.0
```

→ See [Signing your commits — Tags](/en/help/gpg/signing#tags)

### Signing software packages {#packages}

Package managers verify signatures to make sure software has not been tampered with:

```bash
# APT verifies GPG signatures automatically
sudo apt update
# Hit:1 https://deb.debian.org/debian bookworm InRelease
#                                              ^^^^^^^^
#                              InRelease = signed with GPG
```

- **APT** (Debian/Ubuntu) — Each repository is signed with a GPG key
- **RPM** (Fedora/RHEL) — `.rpm` packages contain a GPG signature
- **npm/pip/cargo** — Verify checksums (integrity) but rarely signatures

### Signing documents {#documents}

GPG lets you sign files or documents to prove their authenticity:

```bash
# Sign a document (detached signature)
gpg --detach-sign document.pdf
# Creates document.pdf.sig

# Verify the signature
gpg --verify document.pdf.sig document.pdf
```

→ See [Advanced GPG](/en/help/gpg/advanced) for detached and clear-text signatures

### SSH host verification {#ssh-host}

When you connect to an SSH server for the first time, the server presents its public key. SSH asks you to verify the fingerprint:

```
The authenticity of host 'serveur.com' can't be established.
ED25519 key fingerprint is SHA256:xR8wFv3J5K2pG...dN7mQ.
Are you sure you want to continue connecting (yes/no)?
```

→ See [Introduction to SSH](/en/help/ssh/introduction) to understand this mechanism

## Trust models {#trust}

A signature is only worth something if you trust the public key that verifies it. Two models exist:

### Web of Trust (GPG) {#wot}

**Decentralized** model: users sign each other's keys to establish trust.

```
   Alice signs Bob's key ──> "I confirm that this key belongs to Bob"
   Bob signs Charlie's key ──> "I confirm that this key belongs to Charlie"

   Alice trusts Bob, who trusts Charlie
   ──> Alice can trust Charlie's key (transitivity)
```

→ See [Advanced GPG — Web of Trust](/en/help/gpg/advanced)

### PKI / Certificate authorities (TLS) {#pki}

**Centralized** model: trusted authorities (CAs) sign websites' certificates.

```
   Root authority (e.g. DigiCert)
         │
         ├──  signs  ──>  Intermediate authority
         │                    │
         │                    ├──  signs  ──>  Certificate for sylvain.sh
         │                    │
         │                    └──  signs  ──>  Certificate for github.com
```

Your browser trusts the preinstalled root authorities, and by extension every certificate they have signed.

→ See [Certificates and PKI](/en/help/cryptography/certificates) for details

## Going further {#next}

- [Signing your Git commits](/en/help/gpg/signing) — a practical guide to signing with GPG
- [Certificates and PKI](/en/help/cryptography/certificates) — the chain of trust in detail
- [Asymmetric encryption](/en/help/cryptography/asymmetric) — public and private keys
- [Advanced GPG](/en/help/gpg/advanced) — detached and clear-text signatures, Web of Trust
