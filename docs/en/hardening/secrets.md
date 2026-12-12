---
title: Secrets management
description: Protecting application secrets — environment variables, leak detection, secrets managers and rotation.
---

## The problem with secrets {#intro}

Secrets (API keys, passwords, tokens, certificates, private keys) are far too often hardcoded in source code, committed to Git or shared in plain text on Slack. A leaked AWS key can generate a cryptomining bill of several thousand euros.

| Type                | Example                 | Risk if exposed                |
| ------------------- | ----------------------- | ------------------------------ |
| API key             | `sk-1234...`            | Access to the service, billing |
| JWT token           | `eyJhbG...`             | Identity theft                 |
| DB password         | `POSTGRES_PASSWORD=...` | Access to the data             |
| SSH/GPG private key | `-----BEGIN...`         | Access to servers              |
| Webhook secret      | `whsec_...`             | Webhook forgery                |

## Environment variables {#env}

Store secrets in environment variables, never in code.

```bash
# .env file (NEVER commit this)
DATABASE_URL=postgres://user:pass@localhost:5432/db
API_SECRET=sk-1234567890abcdef

# Load in shell
export $(cat .env | xargs)

# In Node.js
process.env.DATABASE_URL
```

The `.env` file must **always** be in `.gitignore`. Use `.env.example` with dummy values to document the expected variables.

```bash
# .env.example (safe to commit)
DATABASE_URL=postgres://user:password@localhost:5432/mydb
API_SECRET=your-api-secret-here
```

## Preventing leaks {#prevention}

### .gitignore {#gitignore}

```gitignore
# Secrets
.env
.env.local
.env.production
*.pem
*.key
credentials.json
```

### Pre-commit hooks {#hooks}

```bash
# Install git-secrets (AWS)
git secrets --install
git secrets --register-aws

# Or use pre-commit framework with detect-secrets
pip install pre-commit
```

### Detection tools {#detection}

| Tool           | Specialty             | Usage              |
| -------------- | --------------------- | ------------------ |
| git-secrets    | AWS keys              | Pre-commit hook    |
| trufflehog     | Entropy + patterns    | Git history scan   |
| gitleaks       | Configurable patterns | CI/CD pipeline     |
| detect-secrets | Multi-provider        | Pre-commit + audit |

```bash
# Scan entire Git history with trufflehog
trufflehog git file://. --only-verified

# Scan with gitleaks
gitleaks detect --source . --verbose

# If a secret is found in history → rotate it immediately
# Then clean history with git filter-repo (see /en/help/git/large)
```

## Secrets managers {#managers}

In production, do not use `.env` files — prefer a dedicated secrets manager.

| Tool                | Type            | Use case                   |
| ------------------- | --------------- | -------------------------- |
| HashiCorp Vault     | Self-hosted     | Multi-cloud, auto rotation |
| AWS Secrets Manager | Cloud           | AWS ecosystem              |
| Azure Key Vault     | Cloud           | Azure ecosystem            |
| 1Password CLI       | SaaS            | Teams, CI/CD               |
| SOPS                | Encrypted files | GitOps, config as code     |

### Example with SOPS {#sops}

```bash
# Install sops
brew install sops

# Encrypt a file with age
sops --encrypt --age age1... secrets.yaml > secrets.enc.yaml

# Decrypt
sops --decrypt secrets.enc.yaml

# Edit in place (decrypts, opens editor, re-encrypts)
sops secrets.enc.yaml
```

## Secret rotation {#rotation}

Secrets must be renewed regularly (every 90 days at minimum). Automate rotation whenever possible.

- **API keys**: regenerate and update in the secrets manager
- **DB passwords**: update in the database and in the manager simultaneously
- **SSH keys**: see [SSH key management](/en/help/ssh/keys)
- **TLS certificates**: automate with Let's Encrypt / certbot
- **JWT secrets**: renew and invalidate existing tokens

## Diceware and passphrases {#diceware}

The **Diceware** method generates passphrases using **physical dice** and a numbered word list. Each word is selected by rolling 5 dice, which guarantees truly random results (no human bias).

### How it works

```
1. Roll 5 dice              → 4-2-5-1-6
2. Look up in the list      → 42516 = "merge"
3. Repeat 6 times           → "merge clamp hobby plaid cedar omega"
```

Each word adds **~12.9 bits of entropy** (the EFF list contains 7776 words = 6⁵).

### Entropy by number of words

| Words | Bits of entropy | Strength                      |
| ----- | --------------- | ----------------------------- |
| 4     | ~51 bits        | Weak — basic personal use     |
| 5     | ~64 bits        | Decent — everyday use         |
| 6     | ~77 bits        | Good — recommended for most   |
| 7     | ~90 bits        | Very good — important secrets |
| 8     | ~103 bits       | Excellent — master password   |

> **Recommended minimum**: 6 words for serious use (password manager, disk encryption).

### Word lists

| List                    | Size       | Notable feature                        |
| ----------------------- | ---------- | -------------------------------------- |
| **EFF Long Word List**  | 7776 words | Common English words, easy to remember |
| **EFF Short Word List** | 1296 words | Shorter words, less entropy per word   |
| **Diceware FR**         | 7776 words | French list                            |

```bash
# Generate a 6-word passphrase with dice (manual process)
# Roll 5 dice 6 times, look up each result in the word list

# Or use a CSPRNG to simulate (less pure, but practical)
# Using EFF word list:
shuf -n 6 eff_large_wordlist.txt | awk '{print $2}'

# With keepassxc-cli
keepassxc-cli diceware -W 6

# With Bitwarden CLI
bw generate --passphrase --words 6 --separator '-'
```

### Diceware vs random password

| Criterion                    | Diceware (`merge-clamp-hobby-plaid`) | Random (`x7$kQ!9mR2@p`)    |
| ---------------------------- | ------------------------------------ | -------------------------- |
| Memorization                 | Easy (everyday words)                | Very difficult             |
| Manual typing                | Easy                                 | Tedious, frequent mistakes |
| Entropy (6 words / 12 chars) | ~77 bits                             | ~78 bits                   |
| Strength                     | Equivalent at equal length           | Equivalent                 |

> **The main advantage**: a 6-word diceware passphrase is as secure as a random 12-character password, but much easier to remember and type.

## What to do after a leak? {#incident}

1. **Revoke** the compromised secret immediately
2. **Regenerate** a new secret
3. **Deploy** the new secret in the application
4. **Audit** the logs to detect malicious use
5. **Clean** the Git history if necessary (`git filter-repo`)
6. **Post-mortem**: how the leak happened, how to avoid it

## Going further {#next}

- [GPG encryption](/en/help/gpg/advanced) — encrypting sensitive files
- [Large repositories](/en/help/git/large) — cleaning history with git filter-repo
- [Updates and audit](/en/help/hardening/updates) — auditing security with Lynis
