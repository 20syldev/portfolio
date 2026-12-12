---
title: Hardware keys
description: Use a physical key (Yubikey, Nitrokey) with GPG — configuration, subkeys on card, signing and encryption.
---

## Why a hardware key? {#intro}

Storing a private key on disk (software key) exposes it to theft by malware, a disk copy or physical access. A hardware key generates and keeps the private key **on the device** — it never leaves it, even if the machine is compromised.

| Criterion       | Software key         | Hardware key           |
| --------------- | -------------------- | ---------------------- |
| Storage         | File on disk         | Secure chip            |
| Extraction risk | High (can be copied) | Almost none            |
| Portability     | Copy the file        | Plug in the key        |
| Backup          | Regular GPG export   | Backup before transfer |

## Compatible keys {#devices}

| Key            | GPG | FIDO2 | NFC | Approx. price |
| -------------- | --- | ----- | --- | ------------- |
| Yubikey 5      | Yes | Yes   | Yes | ~€55          |
| Yubikey 5 Nano | Yes | Yes   | No  | ~€55          |
| Nitrokey Pro 2 | Yes | No    | No  | ~€50          |
| Nitrokey 3     | Yes | Yes   | Yes | ~€60          |
| OnlyKey        | Yes | Yes   | No  | ~€50          |

## Prepare the subkeys {#subkeys}

The recommended strategy: keep the master key offline and transfer only the subkeys to the device. Generate the subkeys if you haven't already (see [key management](/en/help/gpg/keys)).

```bash
# List existing keys and subkeys
gpg --list-keys --keyid-format long

# Edit key to add subkeys (if needed)
gpg --edit-key user@email.com
> addkey   # Add signing subkey (type 4, ed25519)
> addkey   # Add encryption subkey (type 6, cv25519)
> addkey   # Add authentication subkey (type 8)
> save
```

## Transfer to the card {#keytocard}

**Warning: `keytocard` moves the key, it does not copy it. Back up first!**

```bash
# Back up your keys BEFORE transfer
gpg --export-secret-keys user@email.com > backup-secret.gpg

# Move subkeys to card
gpg --edit-key user@email.com
> key 1        # Select signing subkey
> keytocard    # Choose slot: (1) Signature
> key 1        # Deselect
> key 2        # Select encryption subkey
> keytocard    # Choose slot: (2) Encryption
> key 2
> key 3        # Select authentication subkey
> keytocard    # Choose slot: (3) Authentication
> save
```

After the transfer, `gpg --list-secret-keys` shows `>` next to the subkeys, indicating they are on the card.

## Yubikey configuration {#yubikey}

```bash
# Check card status
gpg --card-status

# Edit card settings
gpg --card-edit
> admin
> passwd     # Change PIN (default: 123456) and Admin PIN (default: 12345678)
> name       # Set cardholder name
> lang       # Set language
> quit
```

Touch policy (Yubikey only): require a physical touch for every operation.

```bash
# Require touch for signing
ykman openpgp keys set-touch sig on

# Require touch for encryption
ykman openpgp keys set-touch enc on
```

## Daily use {#usage}

```bash
# Sign a commit (works automatically if key is on card)
git commit -S -m "signed commit"

# Encrypt a file
gpg --encrypt --recipient user@email.com secret.txt

# The Yubikey blinks → touch it to authorize
```

If the key is not plugged in, GPG returns a `card not available` error. To use the key on several machines, install the public key stubs on each one and plug in the Yubikey when performing the operation.

## Backup and recovery {#backup}

Keep the master key and the subkeys in a safe place (encrypted USB drive, safe, paper printout). If the device is lost or broken:

1. Revoke the old subkeys
2. Restore the backup
3. Generate new subkeys
4. Transfer them to the new device

Consider a second spare hardware key with the same subkeys.

## Going further {#next}

- [Key management](/en/help/gpg/keys) — generate and manage GPG keys
- [Signing commits](/en/help/gpg/signing) — integration with Git
- [Advanced usage](/en/help/gpg/advanced) — export, revocation, Web of Trust
