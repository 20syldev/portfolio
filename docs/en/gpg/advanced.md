---
title: Advanced usage
description: Key export/import, secure backup, revocation certificate, file encryption and keyservers.
---

## Export and import keys {#export-import}

### Export your public key

```bash
# ASCII format (for sharing, GitHub, keyservers)
gpg --armor --export alice@example.com > public-key.asc

# Binary format (smaller, for backups)
gpg --export alice@example.com > public-key.gpg
```

### Export your private key

```bash
gpg --armor --export-secret-keys alice@example.com > private-key.asc
```

> **Warning**: This file contains your private key. **Never** share it and store it in a safe place (encrypted USB drive, password manager).

### Export subkeys only

```bash
gpg --armor --export-secret-subkeys alice@example.com > subkeys.asc
```

Useful to export only the subkeys to a work machine, while keeping the primary key offline.

### Import a key

```bash
# Import a public or private key
gpg --import key-file.asc
```

After importing a private key, set the trust level:

```bash
gpg --edit-key alice@example.com
gpg> trust
# Select 5 (ultimate trust) for your own key
gpg> save
```

### Back up your keys

Here is a recommended backup strategy:

```bash
# Create a backup directory
mkdir -p ~/gpg-backup

# Export everything
gpg --armor --export alice@example.com > ~/gpg-backup/public.asc
gpg --armor --export-secret-keys alice@example.com > ~/gpg-backup/private.asc
gpg --armor --export-ownertrust > ~/gpg-backup/trust.asc
gpg --gen-revoke alice@example.com > ~/gpg-backup/revoke.asc

# Copy to a secure location (encrypted USB, etc.)
```

To restore on a new machine:

```bash
gpg --import public.asc
gpg --import private.asc
gpg --import-ownertrust trust.asc
```

## Revocation certificate {#revocation}

The revocation certificate lets you publicly declare that a key is no longer valid. It is the "emergency button" in case of compromise.

### Generate the certificate

```bash
gpg --gen-revoke alice@example.com > revoke-certificate.asc
```

GPG will ask for a reason:

```
Please select the reason for the revocation:
  0 = No reason specified
  1 = Key has been compromised
  2 = Key is superseded
  3 = Key is no longer used
```

> **Good practice**: Generate the revocation certificate **immediately** after creating your key, and store it separately (USB drive, safe). If you lose access to your private key, this certificate will be the only way to revoke it.

### Use the certificate

In case of compromise:

```bash
# Import the revocation certificate
gpg --import revoke-certificate.asc

# Send to keyserver to notify others
gpg --keyserver hkps://keyserver.ubuntu.com --send-keys 6E4F9B11A8475F3D
```

Once revoked, the key is marked as invalid in your keyring and on keyservers. Existing signatures remain verifiable but will show a warning.

## Encrypt and decrypt {#encrypt}

### Asymmetric encryption (with a public key)

Encrypt a file for a specific recipient:

```bash
# Encrypt for a specific recipient
gpg --encrypt --recipient alice@example.com document.pdf
# Creates document.pdf.gpg

# Encrypt with ASCII output (for email, etc.)
gpg --armor --encrypt --recipient alice@example.com document.pdf
# Creates document.pdf.asc
```

The file can only be decrypted by the owner of the matching private key.

### Encrypt for yourself

```bash
gpg --encrypt --recipient alice@example.com --recipient other@email.com document.pdf
```

Add yourself as a recipient if you want to be able to decrypt the file yourself.

### Symmetric encryption (with a password)

To encrypt without using a key, just a password:

```bash
gpg --symmetric document.pdf
# GPG asks for a passphrase
# Creates document.pdf.gpg
```

Useful to quickly protect a file without needing the recipient's key.

### Decrypt

```bash
gpg --decrypt document.pdf.gpg > document.pdf

# Or let GPG determine the output name
gpg --output document.pdf --decrypt document.pdf.gpg
```

### Sign and encrypt at the same time

```bash
gpg --sign --encrypt --recipient recipient@email.com document.pdf
```

The recipient will be able to verify that you are the one who sent the file **and** decrypt it.

### Clear signature (clearsign)

To sign a text document without encrypting it:

```bash
gpg --clearsign document.txt
# Creates document.txt.asc
```

The result is a readable text file with the signature embedded. This is the format used to sign the [Ubuntu Code of Conduct](https://ubuntu.com/community/ethos/code-of-conduct):

```bash
gpg -u 6E4F9B11A8475F3D --clearsign UbuntuCodeofConduct-2.0.txt
```

### Verify a detached signature

```bash
# Create a detached signature
gpg --detach-sign document.pdf
# Creates document.pdf.sig

# Verify
gpg --verify document.pdf.sig document.pdf
```

## Keyservers {#keyservers}

Keyservers are public directories where you can publish and search for GPG keys.

### Recommended servers

| Server                        | Notable feature                    |
| ----------------------------- | ---------------------------------- |
| `hkps://keyserver.ubuntu.com` | Reliable, used by Ubuntu/Launchpad |
| `hkps://keys.openpgp.org`     | Modern, verifies emails            |
| `hkps://pgp.mit.edu`          | Historical, large key database     |

### Publish your key

```bash
gpg --keyserver hkps://keyserver.ubuntu.com --send-keys 6E4F9B11A8475F3D
```

> **Note**: Once published on a classic keyserver, a key cannot be deleted (only revoked). `keys.openpgp.org` allows deletion because it verifies the email.

### Search for a key

```bash
# Search by email
gpg --keyserver hkps://keyserver.ubuntu.com --search-keys user@example.com

# Import a specific key by ID
gpg --keyserver hkps://keyserver.ubuntu.com --recv-keys KEY_ID
```

### Refresh your keys

To update the keys in your keyring (check revocations, new signatures):

```bash
gpg --keyserver hkps://keyserver.ubuntu.com --refresh-keys
```

## Trust level (WoT) {#trust}

The **Web of Trust** is GPG's decentralized trust model. Instead of a central authority (like SSL certificates), users validate each other by signing each other's keys.

### Trust levels

```bash
gpg --edit-key user@example.com
gpg> trust
```

| Level | Name     | Meaning                                                              |
| ----- | -------- | -------------------------------------------------------------------- |
| 1     | Unknown  | You don't know whether this person verifies keys before signing them |
| 2     | None     | You know this person does not verify keys                            |
| 3     | Marginal | You partially trust their verifications                              |
| 4     | Full     | You fully trust their verifications                                  |
| 5     | Ultimate | It is your own key                                                   |

### Sign someone's key

After verifying a person's identity (in person, through a secure channel):

```bash
# Sign their key
gpg --sign-key user@example.com

# Send the signed key back to a keyserver
gpg --keyserver hkps://keyserver.ubuntu.com --send-keys THEIR_KEY_ID
```

> **Good practice**: Only sign someone's key if you have verified their identity reliably (meeting in person, video call, etc.). Signing keys without verification weakens the Web of Trust.

## Going further {#next}

- [Hardware keys](/en/help/gpg/hardware) — store your keys on a Yubikey or Nitrokey
- [Secrets management](/en/help/hardening/secrets) — protect application secrets
- [Troubleshooting](/en/help/gpg/troubleshooting) — fix common GPG errors
- [Signing your commits](/en/help/gpg/signing) — go back to the Git configuration
