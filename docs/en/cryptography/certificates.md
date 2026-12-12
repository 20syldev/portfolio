---
title: Certificates and PKI
description: Public key infrastructure (PKI), X.509 certificates, certificate authorities, the chain of trust and HTTPS.
---

## The trust problem {#intro}

[Asymmetric cryptography](/en/help/cryptography/asymmetric) solves the key exchange problem. But a new problem appears: **how do you know that the public key really belongs to the right person?**

```
   You want to send an encrypted message to Alice.
   You find a public key labeled "Alice" on the Internet.

   But is it really Alice's key?
   Or is it Eve pretending to be Alice?

   ┌─────────┐       public key       ┌───────┐
   │   You   │  <──────  ???  ──────  │  ???  │  Alice or Eve?
   └─────────┘                        └───────┘
```

Two models answer this question:

| Model                  | Approach      | Used by            |
| ---------------------- | ------------- | ------------------ |
| **Web of Trust**       | Decentralized | GPG                |
| **PKI (certificates)** | Centralized   | HTTPS, TLS, S/MIME |

## X.509 certificates {#x509}

A **digital certificate** is an electronic document that binds a public key to an identity. The most widely used standard is **X.509** (used by TLS/HTTPS).

### Structure of a certificate {#structure}

| Field                   | Description                                 | Example                            |
| ----------------------- | ------------------------------------------- | ---------------------------------- |
| **Subject**             | Identity of the owner                       | `CN=sylvain.sh`                    |
| **Issuer**              | Authority that signed the certificate       | `CN=Let's Encrypt Authority X3`    |
| **Public Key**          | The owner's public key                      | RSA-2048 or ECDSA key              |
| **Serial Number**       | Unique identifier of the certificate        | `03:A1:B2:C3:...`                  |
| **Not Before**          | Validity start date                         | `2025-01-01 00:00:00 UTC`          |
| **Not After**           | Expiration date                             | `2025-04-01 00:00:00 UTC`          |
| **Signature Algorithm** | Algorithm the issuer used to sign           | `SHA256withRSA`, `SHA256withECDSA` |
| **Signature**           | The issuer's signature of the certificate   | Binary data                        |
| **SAN**                 | Subject Alternative Names (covered domains) | `sylvain.sh, *.sylvain.sh`         |

### Viewing a certificate in practice {#view}

```bash
# View a website's certificate
openssl s_client -connect sylvain.sh:443 < /dev/null 2>/dev/null | \
  openssl x509 -text -noout
```

```
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number: 03:a1:b2:c3:...
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: C = US, O = Let's Encrypt, CN = R3
        Validity
            Not Before: Jan  1 00:00:00 2025 GMT
            Not After : Apr  1 00:00:00 2025 GMT
        Subject: CN = sylvain.sh
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
```

## Certificate authorities (CA) {#ca}

A **certificate authority** (CA) is a trusted third party that signs certificates. It guarantees: "I have verified that this public key really belongs to this identity."

### Trust hierarchy {#hierarchy}

CAs are organized in a hierarchical tree:

```
   ┌────────────────────────┐
   │        Root CA         │  Preinstalled in your browser/OS
   │     E.g. DigiCert      │  Signs itself (self-signed)
   └────────────┬───────────┘
                │  signs
                ▼
   ┌────────────────────────┐
   │  Intermediate CA       │  Signed by the root
   │  E.g. Let's Encrypt R3 │  Signs the end certificates
   └────────────┬───────────┘
                │  signs
                ▼
   ┌────────────────────────┐
   │    End certificate     │  Your site's certificate
   │    E.g. sylvain.sh     │  Contains your public key
   └────────────────────────┘
```

> **Why intermediates?** The root CA's private key is extremely sensitive (stored offline in a vault). Intermediate CAs make it possible to sign certificates day to day without exposing the root key.

### Trusted root CAs {#root-cas}

Your browser and your operating system ship with a list of **trusted root CAs** (about 100-150 depending on the OS). You trust them implicitly:

| Root CA               | Used by                             |
| --------------------- | ----------------------------------- |
| DigiCert              | Enterprise sites, banks             |
| Let's Encrypt (ISRG)  | ~50% of HTTPS sites worldwide       |
| Sectigo (ex-Comodo)   | Hosting providers, commercial sites |
| GlobalSign            | Cloud services, IoT                 |
| Google Trust Services | Google domains, GCP                 |

## Certificate verification {#browser}

When you visit `https://sylvain.sh`, here is what happens:

```
      Browser                                  Server (sylvain.sh)
   ┌──────────┐                                ┌───────────────────┐
   │          │  ────  1. ClientHello  ─────>  │                   │
   │          │                                │                   │
   │          │  <────  2. Certificates  ────  │                   │
   │          │         - sylvain.sh           │                   │
   │          │         - Intermediate R3      │                   │
   └──────────┘                                └───────────────────┘

   3. Browser checks:
   ┌───────────────────────────────────────────────────────────────┐
   │  a. sylvain.sh signed by R3?         →  R3 public key      ✓  │
   │  b. R3 signed by ISRG Root X1?       →  Root key           ✓  │
   │  c. ISRG Root X1 in the CAs?         →  Preinstalled       ✓  │
   │  d. Certificate expired?             →  Valid              ✓  │
   │  e. Domain matches the SAN?          →  sylvain.sh ∈ SAN   ✓  │
   └───────────────────────────────────────────────────────────────┘

   4. Secure connection established 🔒
```

If even one check fails, the browser displays a security warning.

## HTTPS and TLS {#tls}

**TLS** (Transport Layer Security) is the protocol that secures HTTPS. It combines everything we have seen:

### The simplified TLS handshake {#handshake}

```
     Client                                                Server
   ┌────────┐                                            ┌────────┐
   │        │  ───────────  1. ClientHello  ──────────>  │        │
   │        │              Supported algorithms          │        │
   │        │                                            │        │
   │        │  <──────────  2. ServerHello  ───────────  │        │
   │        │            Certificate + algorithm         │        │
   │        │                                            │        │
   │        │          3. Certificate verification       │        │
   │        │                                            │        │
   │        │  <──────────  4. Diffie-Hellman  ───────>  │        │
   │        │              Shared secret created         │        │
   └────────┘                                            └────────┘

   5. Encrypted communication (AES-GCM / ChaCha20)
   ┌──────────┐  ═══════════════════════════════════  ┌───────────┐
   │  Client  │      Encrypted data (symmetric)       │  Server   │
   └──────────┘  ═══════════════════════════════════  └───────────┘
```

**In summary:**

1. **Asymmetric** (certificate) → Authenticate the server
2. **Key exchange** (Diffie-Hellman) → Create a shared secret
3. **Symmetric** (AES-GCM) → Encrypt all the data quickly

> This is the perfect combination: asymmetric for trust, symmetric for performance.

## Let's Encrypt {#letsencrypt}

**Let's Encrypt** is a free, automated certificate authority launched in 2015 by the ISRG (Internet Security Research Group). It revolutionized HTTPS by making it accessible to everyone.

- **Free** — No need to pay for a TLS certificate
- **Automated** — The ACME protocol automates issuance and renewal
- **Open** — Open source, transparent project

```bash
# Get a certificate with certbot (Let's Encrypt client)
sudo certbot --nginx -d sylvain.sh -d www.sylvain.sh

# Auto-renewal is configured automatically
sudo certbot renew --dry-run
```

Let's Encrypt certificates expire after **90 days**, encouraging automatic renewal and limiting the impact of a possible compromise.

## Web of Trust vs PKI {#wot-vs-pki}

| Criterion            | Web of Trust (GPG)           | PKI (Certificates)                        |
| -------------------- | ---------------------------- | ----------------------------------------- |
| **Model**            | Decentralized                | Centralized (hierarchical)                |
| **Trust**            | Users sign each other's keys | CAs sign the certificates                 |
| **Validation**       | By peers (direct knowledge)  | By the authority (administrative check)   |
| **Point of failure** | No single point              | If a CA is compromised, the whole tree is |
| **Revocation**       | GPG revocation certificate   | CRL / OCSP                                |
| **Use**              | Email, Git commits, files    | HTTPS, TLS, S/MIME                        |
| **Scalability**      | Hard at large scale          | Works for the whole Internet              |

→ See [Advanced GPG — Web of Trust](/en/help/gpg/advanced) for the hands-on side

## Going further {#next}

- [Glossary and resources](/en/help/cryptography/glossary) — terms, algorithms and references
- [Digital signatures](/en/help/cryptography/signatures) — the mechanism behind certificates
- [Asymmetric encryption](/en/help/cryptography/asymmetric) — public and private keys
- [Advanced GPG](/en/help/gpg/advanced) — Web of Trust, detached signatures
