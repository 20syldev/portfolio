---
title: Glossary and Resources
description: A glossary of cryptographic terms, an algorithm summary table and resources to go deeper.
---

## Glossary {#glossary}

| Term                           | Definition                                                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **AEAD**                       | Authenticated Encryption with Associated Data — encryption that provides both confidentiality and integrity (e.g. AES-GCM, ChaCha20-Poly1305). |
| **AES**                        | Advanced Encryption Standard — symmetric block cipher, the standard since 2001.                                                                |
| **Asymmetric (cryptography)**  | System with two keys (public + private). Also called public-key cryptography.                                                                  |
| **BLAKE3**                     | Modern hash function (2020), very fast and parallelizable.                                                                                     |
| **Block (cipher)**             | Algorithm that encrypts data in fixed-size blocks (e.g. AES = 128 bits).                                                                       |
| **Certificate Authority (CA)** | Trusted third party that signs digital certificates to bind a public key to an identity.                                                       |
| **ChaCha20**                   | Symmetric stream cipher, an alternative to AES. Used by WireGuard and TLS 1.3.                                                                 |
| **Collision**                  | Two different inputs that produce the same hash. A sign that a hash algorithm is broken.                                                       |
| **CRL**                        | Certificate Revocation List — list of revoked certificates published by a CA.                                                                  |
| **Decryption**                 | The reverse operation of encryption: recovering the original message from the encrypted message and the key.                                   |
| **Diffie-Hellman**             | Key exchange protocol that creates a shared secret over an insecure channel (1976).                                                            |
| **Digest**                     | The output of a hash function. Synonym of hash or fingerprint.                                                                                 |
| **Digital certificate**        | Electronic document (X.509) that binds a public key to an identity, signed by a CA.                                                            |
| **Digital signature**          | Cryptographic proof of authenticity and integrity: the hash of the message encrypted with the private key.                                     |
| **DSA**                        | Digital Signature Algorithm — deprecated signature algorithm, replaced by ECDSA and ed25519.                                                   |
| **ECDSA**                      | Elliptic Curve Digital Signature Algorithm — signature algorithm based on elliptic curves.                                                     |
| **ed25519**                    | Signature algorithm on the Edwards curve 25519. Fast, secure, 32-byte keys. Recommended for SSH and GPG.                                       |
| **Elliptic curve (ECC)**       | Mathematical basis of some asymmetric algorithms (ed25519, ECDSA, X25519). Offers shorter keys than RSA.                                       |
| **Encryption**                 | Reversible transformation of data to make it unreadable without the key.                                                                       |
| **Fingerprint**                | Hash of a public key, used as a short identifier (e.g. a 40-hex GPG fingerprint).                                                              |
| **GCM**                        | Galois/Counter Mode — mode of operation for block ciphers with built-in authentication.                                                        |
| **GPG (GnuPG)**                | Free implementation of the OpenPGP standard. Used to sign, encrypt and verify data.                                                            |
| **Hashing**                    | Irreversible transformation of data into a fixed-size fingerprint. Not encryption.                                                             |
| **HMAC**                       | Hash-based Message Authentication Code — authentication code using a secret key and a hash function.                                           |
| **IV (initialization vector)** | Random value added at the start of encryption so that two identical messages produce different results.                                        |
| **Key pair**                   | A public key + private key set, mathematically linked.                                                                                         |
| **Keyring**                    | The set of stored keys (e.g. `~/.gnupg/` for GPG).                                                                                             |
| **Let's Encrypt**              | Free, automated certificate authority (ISRG). ACME protocol.                                                                                   |
| **MD5**                        | Broken hash function (128 bits). Should no longer be used for security.                                                                        |
| **Non-repudiation**            | Guarantee that the author cannot deny having signed a message.                                                                                 |
| **Nonce**                      | Number used once — a unique random value used a single time to prevent replay attacks.                                                         |
| **OCSP**                       | Online Certificate Status Protocol — real-time check of a certificate's revocation status.                                                     |
| **OpenPGP**                    | Open cryptography standard (RFC 4880) implemented by GPG.                                                                                      |
| **PBKDF2**                     | Password-Based Key Derivation Function 2 — derives an encryption key from a password.                                                          |
| **Pinentry**                   | Program that displays the passphrase prompt for GPG.                                                                                           |
| **PKI**                        | Public Key Infrastructure — hierarchical system of certificates and certificate authorities.                                                   |
| **Post-quantum**               | Algorithms resistant to quantum computer attacks (ML-KEM, ML-DSA, standardized by NIST in 2024).                                               |
| **Preimage (resistance)**      | The impossibility of recovering the input from a given hash.                                                                                   |
| **Private key**                | The secret part of an asymmetric key pair. Used to sign and decrypt. Must never be shared.                                                     |
| **Public key**                 | The shareable part of an asymmetric key pair. Used to verify signatures and to encrypt.                                                        |
| **RSA**                        | Asymmetric algorithm based on factoring large prime numbers (1977). 2048-4096 bit keys.                                                        |
| **Salt**                       | Random value added before hashing a password to counter rainbow tables.                                                                        |
| **SHA-1**                      | Secure Hash Algorithm (160 bits). Deprecated since 2017 (collision found). Still used by Git.                                                  |
| **SHA-256**                    | Secure Hash Algorithm (256 bits). Current standard for signatures and certificates.                                                            |
| **Stream (cipher)**            | Algorithm that encrypts data bit by bit or byte by byte (e.g. ChaCha20).                                                                       |
| **Subkey**                     | Secondary key attached to a main GPG key. Lets you separate uses (signing, encryption).                                                        |
| **Symmetric (cryptography)**   | System with a single key shared between both parties (e.g. AES, ChaCha20).                                                                     |
| **TLS**                        | Transport Layer Security — protocol that secures HTTPS. Combines asymmetric cryptography, key exchange and symmetric cryptography.             |
| **UID**                        | User ID — identity associated with a GPG key (name + email).                                                                                   |
| **Web of Trust**               | Decentralized trust model (GPG) where users sign each other's keys.                                                                            |
| **X.509**                      | Digital certificate standard used by TLS/HTTPS.                                                                                                |
| **X25519**                     | Key exchange algorithm on Curve25519. Used by TLS 1.3 and WireGuard.                                                                           |

## Algorithm summary {#algorithms}

| Algorithm         | Type          | Key/output size | Status      | Main use                         |
| ----------------- | ------------- | --------------- | ----------- | -------------------------------- |
| AES-128           | Symmetric     | 128 bits        | Recommended | Standard encryption              |
| AES-256           | Symmetric     | 256 bits        | Recommended | Sensitive data                   |
| ChaCha20-Poly1305 | Symmetric     | 256 bits        | Recommended | TLS, VPN, mobile                 |
| 3DES              | Symmetric     | 168 bits        | Deprecated  | Legacy                           |
| DES               | Symmetric     | 56 bits         | Broken      | Do not use                       |
| RSA               | Asymmetric    | 2048-4096 bits  | Acceptable  | TLS, signatures, encryption      |
| ECDSA             | Asymmetric    | 256-384 bits    | Recommended | Signatures, TLS                  |
| ed25519           | Asymmetric    | 256 bits        | Recommended | SSH, GPG, modern signatures      |
| X25519            | Asymmetric    | 256 bits        | Recommended | Key exchange                     |
| Diffie-Hellman    | Exchange      | 2048+ bits      | Acceptable  | Key exchange (prefer ECDH)       |
| MD5               | Hashing       | 128 bits        | Broken      | Do not use                       |
| SHA-1             | Hashing       | 160 bits        | Deprecated  | Legacy (Git)                     |
| SHA-256           | Hashing       | 256 bits        | Recommended | Universal standard               |
| SHA-512           | Hashing       | 512 bits        | Recommended | High security                    |
| SHA-3             | Hashing       | 256-512 bits    | Recommended | Alternative to SHA-2             |
| BLAKE3            | Hashing       | 256 bits        | Recommended | High performance                 |
| bcrypt            | Password hash | 184 bits        | Recommended | Passwords                        |
| argon2            | Password hash | Variable        | Recommended | Passwords (state of the art)     |
| ML-KEM            | Post-quantum  | Variable        | New         | Key exchange (quantum-resistant) |
| ML-DSA            | Post-quantum  | Variable        | New         | Signatures (quantum-resistant)   |

## Practical guides {#practice}

This documentation covers the **theory**. For hands-on practice, see the dedicated guides:

### GPG {#gpg-guides}

- [Introduction to GPG](/en/help/gpg/introduction) — overview and concepts
- [Installing GPG](/en/help/gpg/installation) — install GPG on your system
- [Generating GPG keys](/en/help/gpg/keys) — create your key pair
- [Signing your Git commits](/en/help/gpg/signing) — set up automatic signing
- [GitHub integration](/en/help/gpg/github) — "Verified" badge on your commits
- [Advanced GPG](/en/help/gpg/advanced) — subkeys, Web of Trust, encryption
- [GPG troubleshooting](/en/help/gpg/troubleshooting) — fix common errors

### SSH {#ssh-guides}

- [Introduction to SSH](/en/help/ssh/introduction) — overview of the protocol
- [Installing SSH](/en/help/ssh/installation) — set up client and server
- [Managing SSH keys](/en/help/ssh/keys) — generate and manage your keys
- [Using SSH](/en/help/ssh/usage) — connections, SCP, tunnels
- [SSH configuration](/en/help/ssh/config) — the `~/.ssh/config` file
- [SSH security](/en/help/ssh/security) — harden the configuration
- [SSH troubleshooting](/en/help/ssh/troubleshooting) — fix common errors

## External resources {#resources}

- **Serious Cryptography** — Book by Jean-Philippe Aumasson, an accessible reference on modern cryptography
- **NIST Cryptographic Standards** — Official standards (AES, SHA, post-quantum)
- **Mozilla SSL Configuration Generator** — Generator for recommended TLS configuration
- **Let's Encrypt Documentation** — Official guide to free certificates
- **GnuPG Manual** — Official GPG documentation

## Going further {#next}

- [Introduction to cryptography](/en/help/cryptography/introduction) — back to the fundamentals
- [Introduction to GPG](/en/help/gpg/introduction) — asymmetric cryptography in practice
- [Introduction to SSH](/en/help/ssh/introduction) — secure connections in practice
