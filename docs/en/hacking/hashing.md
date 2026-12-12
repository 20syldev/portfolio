---
title: Hash cracking
description: Identifying and cracking hashes with Hashcat and John the Ripper — hash types, wordlists, rainbow tables, salting and modern algorithms.
---

## Why hash cracking? {#intro}

**Hash cracking** consists of recovering the plaintext from a hash. It is an essential pentest skill:

- **Leaked databases** — Millions of hashes circulate after breaches
- **/etc/shadow files** — After gaining access to a Linux system, cracking user passwords
- **NTLM hashes** — Extracted from Windows machines (SAM, LSASS)
- **Application hashes** — WordPress, Joomla, web databases

> For the theory behind hash functions (properties, algorithms, uses), see the [cryptography documentation](/en/help/cryptography/hashing).

## Identifying a hash {#identify}

Before cracking a hash, you need to identify its **type**. The length and format give clues:

| Type        | Length   | Format                    | Example                                     |
| ----------- | -------- | ------------------------- | ------------------------------------------- |
| **MD5**     | 32 hex   | `[a-f0-9]{32}`            | `5f4dcc3b5aa765d61d8327deb882cf99`          |
| **SHA-1**   | 40 hex   | `[a-f0-9]{40}`            | `5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8`  |
| **SHA-256** | 64 hex   | `[a-f0-9]{64}`            | `5e884898da28047151d0e56f8dc629...`         |
| **SHA-512** | 128 hex  | `[a-f0-9]{128}`           | `b109f3bbbc244eb82441917ed06d...`           |
| **bcrypt**  | 60 chars | `$2b$XX$...`              | `$2b$12$LJ3m4ys3Hzf...`                     |
| **NTLM**    | 32 hex   | `[a-f0-9]{32}` (like MD5) | `a4f49c406510bdcab6824ee7c30fd852`          |
| **MySQL 5** | 40 hex   | `*` + `[A-F0-9]{40}`      | `*6BB4837EB74329105EE4568DDA7DC67ED2CA2AD9` |

### Identification tools

```bash
# Identify hash type with hashid
hashid '5f4dcc3b5aa765d61d8327deb882cf99'
# [+] MD5
# [+] MD4
# [+] NTLM

# Identify with hash-identifier
hash-identifier
# > 5f4dcc3b5aa765d61d8327deb882cf99
# Possible Hashs:
# [+] MD5

# Identify with name-that-hash (modern alternative)
nth --text '5f4dcc3b5aa765d61d8327deb882cf99'
```

> **MD5 vs NTLM**: Both are 32 hexadecimal characters. Context helps tell them apart (Windows file → NTLM, web application → often MD5).

## Hashcat {#hashcat}

**Hashcat** is the fastest cracking tool thanks to its use of the GPU. It supports more than 300 hash types.

### Hash modes (-m)

| Mode    | Type                | Example                            |
| ------- | ------------------- | ---------------------------------- |
| `0`     | MD5                 | `5f4dcc3b5aa765d61d8327deb882cf99` |
| `100`   | SHA-1               | `5baa61e4c9b93...`                 |
| `1400`  | SHA-256             | `5e884898da280...`                 |
| `1800`  | sha512crypt ($6$)   | Linux /etc/shadow                  |
| `1000`  | NTLM                | Windows                            |
| `3200`  | bcrypt              | `$2b$12$...`                       |
| `400`   | WordPress (phpass)  | `$P$B...`                          |
| `13100` | Kerberoasting (TGS) | `$krb5tgs$23$...`                  |

### Attack types (-a)

| Mode | Type           | Description                       |
| ---- | -------------- | --------------------------------- |
| `0`  | Dictionary     | Tests every word in a wordlist    |
| `1`  | Combination    | Combines words from two wordlists |
| `3`  | Brute force    | Tests every combination (mask)    |
| `6`  | Hybrid WL+mask | Wordlist + mask suffix            |
| `7`  | Hybrid mask+WL | Mask prefix + wordlist            |

### Practical examples

```bash
# Dictionary attack on MD5 hash
hashcat -m 0 -a 0 hash.txt /usr/share/wordlists/rockyou.txt

# Dictionary attack with rules (mutations: capitalize, add numbers, etc.)
hashcat -m 0 -a 0 hash.txt /usr/share/wordlists/rockyou.txt -r /usr/share/hashcat/rules/best64.rule

# Brute force with mask (8 chars, lowercase + digits)
hashcat -m 0 -a 3 hash.txt '?l?l?l?l?l?d?d?d'

# Crack NTLM hashes from Windows
hashcat -m 1000 -a 0 ntlm_hashes.txt /usr/share/wordlists/rockyou.txt

# Crack Linux shadow hashes (SHA-512)
hashcat -m 1800 -a 0 shadow_hashes.txt /usr/share/wordlists/rockyou.txt

# Show cracked passwords
hashcat -m 0 hash.txt --show
```

### Masks

| Character | Meaning                 |
| --------- | ----------------------- |
| `?l`      | Lowercase (a-z)         |
| `?u`      | Uppercase (A-Z)         |
| `?d`      | Digit (0-9)             |
| `?s`      | Special character       |
| `?a`      | Everything (`?l?u?d?s`) |

```bash
# 8-character password: uppercase + 6 lowercase + digit
hashcat -m 0 -a 3 hash.txt '?u?l?l?l?l?l?l?d'
```

## John the Ripper {#john}

**John the Ripper** (often called "John") is a versatile cracking tool, particularly good for Linux hashes and special formats.

```bash
# Basic dictionary attack (auto-detect hash format)
john hash.txt --wordlist=/usr/share/wordlists/rockyou.txt

# Specify hash format explicitly
john hash.txt --format=raw-md5 --wordlist=/usr/share/wordlists/rockyou.txt

# Crack /etc/shadow (combine with /etc/passwd first)
unshadow /etc/passwd /etc/shadow > unshadowed.txt
john unshadowed.txt --wordlist=/usr/share/wordlists/rockyou.txt

# Crack ZIP file password
zip2john protected.zip > zip_hash.txt
john zip_hash.txt --wordlist=/usr/share/wordlists/rockyou.txt

# Crack SSH private key passphrase
ssh2john id_rsa > ssh_hash.txt
john ssh_hash.txt --wordlist=/usr/share/wordlists/rockyou.txt

# Show cracked passwords
john hash.txt --show

# Incremental mode (brute force)
john hash.txt --incremental
```

### Useful John formats

| Command        | Target format                |
| -------------- | ---------------------------- |
| `zip2john`     | Password-protected ZIP files |
| `rar2john`     | Password-protected RAR files |
| `ssh2john`     | Protected SSH keys           |
| `pdf2john`     | Protected PDF files          |
| `keepass2john` | KeePass databases            |
| `office2john`  | Office documents             |

## Rainbow tables {#rainbow}

**Rainbow tables** are tables of precomputed hashes. Instead of computing the hash in real time, you search directly in the table.

```
Without a rainbow table:          With a rainbow table:
"password" → hash() → compare     hash → lookup in the table → "password"
(computed on each attempt)        (instant lookup)
```

### Why salting makes them useless

A **salt** is a random value added to the password before hashing. Each user has a different salt, so a distinct rainbow table would be needed for each salt — making the approach impractical.

```
No salt:   hash("password")           = abc123 (same hash for everyone)
With salt: hash("password" + "x7k2m") = def456 (unique hash per user)
           hash("password" + "p9w3r") = ghi789 (different hash, same password)
```

> Modern algorithms (bcrypt, argon2) incorporate the salt automatically.

## Wordlists {#wordlists}

The quality of the wordlist is often more important than raw computing power.

### Popular wordlists

| Wordlist               | Size        | Content                           |
| ---------------------- | ----------- | --------------------------------- |
| **rockyou.txt**        | ~14M words  | Real data breaches                |
| **SecLists**           | Variable    | Collection of lists by category   |
| **CrackStation**       | ~1.5B words | Massive compilation of leaks      |
| **Probable-Wordlists** | Variable    | Ranked by frequency of occurrence |

```bash
# rockyou.txt is included in Kali Linux
ls /usr/share/wordlists/rockyou.txt

# SecLists (install if not present)
sudo apt install seclists
ls /usr/share/seclists/Passwords/
```

### Generating custom wordlists

```bash
# Generate custom wordlist with crunch (min 6, max 8, charset)
crunch 6 8 abcdefghijklmnopqrstuvwxyz0123456789 -o custom.txt

# Scrape website for keywords (useful for targeted attacks)
cewl http://target.com -d 3 -m 5 -w cewl_wordlist.txt

# Generate variations with rules
hashcat --stdout /usr/share/wordlists/rockyou.txt -r /usr/share/hashcat/rules/best64.rule > mutated.txt
```

## Modern algorithms and resistance {#modern}

Algorithms designed for password storage are **deliberately slow**:

| Algorithm   | Speed (GPU)   | Resistance to cracking | Tunable                    |
| ----------- | ------------- | ---------------------- | -------------------------- |
| **MD5**     | ~50 billion/s | Very low               | No                         |
| **SHA-256** | ~5 billion/s  | Low                    | No                         |
| **bcrypt**  | ~30,000/s     | Strong                 | Cost (rounds)              |
| **scrypt**  | ~10,000/s     | Very strong            | CPU + memory               |
| **argon2**  | ~5,000/s      | Highest                | CPU + memory + parallelism |

> **The difference is massive**: you go from billions of attempts per second (MD5) to a few thousand (argon2). An 8-character password in MD5 is cracked in minutes, in argon2 it takes years.

## Going further {#next}

- [Bruteforce](/en/help/hacking/bruteforce) — advanced Hashcat, rules engine, online bruteforce and wordlist generation
- [Passwords and authentication](/en/help/hacking/passwords) — storage, attacks and best practices
- [Hash functions](/en/help/cryptography/hashing) — theory of cryptographic hash functions
- [Privilege escalation](/en/help/hacking/privesc) — using cracked hashes to escalate privileges
