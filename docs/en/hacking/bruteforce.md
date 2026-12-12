---
title: Bruteforce
description: Offline and online brute force attacks — advanced Hashcat, John the Ripper, Hydra, wordlist generation, benchmarks and protections.
---

## Offline vs online {#intro}

Bruteforce splits into two main categories:

```
Offline (hash cracking)                 Online (remote service)
────────────────────────                ────────────────────────
Target: hash file                       Target: login form, SSH, FTP
Speed: billions/s (GPU)                 Speed: limited by the network
Detection: none (local)                 Detection: logs, rate limiting
Tools: Hashcat, John                    Tools: Hydra, Medusa, CrackMapExec
```

> For the basics of hash cracking (identification, modes, simple examples), see the [Hash cracking documentation](/en/help/hacking/hashing).

## Advanced Hashcat {#hashcat-advanced}

[Hashcat](https://hashcat.net/) uses the power of the GPU to reach massive cracking speeds. Beyond basic attacks, its rules engine and combined modes are formidable.

### Rules engine {#rules}

**Rules** apply mutations to each word of a wordlist: capitalization, adding digits, substitutions, reversals, etc. It is often more effective than pure bruteforce.

| Rule file                   | Mutations | Effectiveness                         |
| --------------------------- | --------- | ------------------------------------- |
| `best64.rule`               | 64        | Fast, good results/time ratio         |
| `rockyou-30000.rule`        | 30,000    | Very thorough, slower                 |
| `dive.rule`                 | 99,000+   | Exhaustive, long attack               |
| `OneRuleToRuleThemAll.rule` | 51,000+   | Community-made, excellent compromise  |
| `toggles5.rule`             | 31        | Case toggle on the first 5 characters |

```bash
# Dictionary attack with best64 rules
hashcat -m 0 -a 0 hash.txt /usr/share/wordlists/rockyou.txt \
  -r /usr/share/hashcat/rules/best64.rule

# Stack multiple rule files (each word passes through both)
hashcat -m 0 -a 0 hash.txt wordlist.txt \
  -r rules1.rule -r rules2.rule

# Generate rule candidates to stdout (preview mutations)
hashcat --stdout wordlist.txt -r /usr/share/hashcat/rules/best64.rule | head -20
```

### Rule syntax

| Function         | Syntax | Example (`password`) |
| ---------------- | ------ | -------------------- |
| Nothing          | `:`    | `password`           |
| Capitalize first | `c`    | `Password`           |
| Uppercase all    | `u`    | `PASSWORD`           |
| Reverse          | `r`    | `drowssap`           |
| Append character | `$X`   | `$1` → `password1`   |
| Prefix character | `^X`   | `^@` → `@password`   |
| Substitute       | `sXY`  | `sa@` → `p@ssword`   |
| Duplicate        | `d`    | `passwordpassword`   |
| Truncate N chars | `]`    | `passwor`            |

```bash
# Custom rule: capitalize, then append a digit and "!"
echo 'c $1 $!' > custom.rule
hashcat -m 0 -a 0 hash.txt wordlist.txt -r custom.rule
# "password" → "Password1!"
```

### Advanced mask attacks {#masks}

Masks let you target precise patterns. Reminder of the characters:

| Character | Meaning                 |
| --------- | ----------------------- |
| `?l`      | Lowercase (a-z)         |
| `?u`      | Uppercase (A-Z)         |
| `?d`      | Digit (0-9)             |
| `?s`      | Special character       |
| `?a`      | Everything (`?l?u?d?s`) |

```bash
# Pattern: capitalized 5-letter word + 2 digits + special char
# Ex: "Admin42!" "Hello99#"
hashcat -m 0 -a 3 hash.txt '?u?l?l?l?l?d?d?s'

# Custom charset: only vowels in position 2 and 4
hashcat -m 0 -a 3 hash.txt -1 aeiou '?u?1?l?1?l?d?d'

# Incremental length (6 to 10 chars)
hashcat -m 0 -a 3 hash.txt --increment --increment-min 6 --increment-max 10 '?a?a?a?a?a?a?a?a?a?a'
```

### Hybrid attacks {#hybrid}

Combine a wordlist with a mask to cover common patterns (word + digits, prefix + word).

```bash
# Mode 6: wordlist + mask suffix
# "password" → "password01", "password99", "password2024"
hashcat -m 0 -a 6 hash.txt wordlist.txt '?d?d?d?d'

# Mode 7: mask prefix + wordlist
# "password" → "123password", "007password"
hashcat -m 0 -a 7 hash.txt '?d?d?d' wordlist.txt

# Combination attack: word1 + word2 from two lists
hashcat -m 0 -a 1 hash.txt list1.txt list2.txt
```

### PRINCE attack {#prince}

The **PRINCE** attack (PRobability INfinite Chained Elements) generates word combinations by chaining elements from a wordlist, sorted by probability.

```bash
# PRINCE attack (requires princeprocessor)
pp64 < wordlist.txt | hashcat -m 0 hash.txt
```

### Useful options {#options}

```bash
# Show cracked passwords
hashcat -m 0 hash.txt --show

# Resume interrupted session
hashcat -m 0 hash.txt --restore

# Set workload profile (1=low, 2=default, 3=high, 4=nightmare)
hashcat -m 0 -a 0 hash.txt wordlist.txt -w 3

# Use specific GPU device
hashcat -m 0 -a 0 hash.txt wordlist.txt -d 1

# Benchmark all hash types
hashcat -b

# Benchmark a specific hash type
hashcat -b -m 1000
```

## Advanced John the Ripper {#john-advanced}

[John the Ripper](https://www.openwall.com/john/) excels on the CPU and supports a very large number of formats thanks to its `*2john` modules.

### Attack modes

| Mode            | Description                                      |
| --------------- | ------------------------------------------------ |
| `--wordlist`    | Dictionary attack                                |
| `--rules`       | Applies mutations (similar to Hashcat rules)     |
| `--incremental` | Pure bruteforce (every combination)              |
| `--single`      | Uses information from the file (username, GECOS) |
| `--markov`      | Bruteforce guided by Markov statistics           |

```bash
# Wordlist with rules (John's built-in mutations)
john hash.txt --wordlist=rockyou.txt --rules=All

# Incremental with specific charset
john hash.txt --incremental=Digits

# Single crack mode (uses username as base)
john hash.txt --single

# Show supported formats
john --list=formats

# Show cracked passwords
john hash.txt --show
```

### \*2john modules {#2john}

John's strength: converting almost anything into a crackable hash.

| Module           | Target format      | Example                                 |
| ---------------- | ------------------ | --------------------------------------- |
| `zip2john`       | ZIP files          | `zip2john secret.zip > hash.txt`        |
| `rar2john`       | RAR files          | `rar2john archive.rar > hash.txt`       |
| `ssh2john`       | Protected SSH keys | `ssh2john id_rsa > hash.txt`            |
| `pdf2john`       | PDF files          | `pdf2john document.pdf > hash.txt`      |
| `keepass2john`   | KeePass databases  | `keepass2john database.kdbx > hash.txt` |
| `office2john`    | Office documents   | `office2john document.docx > hash.txt`  |
| `gpg2john`       | Protected GPG keys | `gpg2john private.key > hash.txt`       |
| `bitlocker2john` | BitLocker volumes  | `bitlocker2john /dev/sda1 > hash.txt`   |
| `wpa2john`       | Wi-Fi handshakes   | `wpa2john capture.pcap > hash.txt`      |

```bash
# Full workflow: crack a password-protected ZIP
zip2john protected.zip > zip_hash.txt
john zip_hash.txt --wordlist=/usr/share/wordlists/rockyou.txt

# Crack an SSH private key passphrase
ssh2john ~/.ssh/id_rsa > ssh_hash.txt
john ssh_hash.txt --wordlist=rockyou.txt --rules=All
```

## Hashcat vs John {#comparison}

| Criterion           | Hashcat                          | John the Ripper                 |
| ------------------- | -------------------------------- | ------------------------------- |
| **Acceleration**    | GPU (OpenCL, CUDA)               | CPU (limited GPU)               |
| **Speed**           | Very fast on GPU                 | Slower, but versatile           |
| **Formats**         | 300+ hash types                  | 200+ formats + `*2john` modules |
| **Rules**           | Clean, very flexible syntax      | Compatible, different syntax    |
| **Exotic formats**  | Limited                          | Excellent (ZIP, PDF, SSH, etc.) |
| **Session/restore** | Yes                              | Yes                             |
| **When to use it**  | Massive cracking of known hashes | Special formats, no GPU         |

> **In summary**: Hashcat for raw speed (MD5, NTLM, SHA), John for exotic formats (ZIP, PDF, SSH, Wi-Fi).

## Benchmarks {#benchmarks}

Approximate speeds with a modern GPU (RTX 4090):

| Algorithm         | Hashcat (GPU)  | John (CPU, 8 cores) |
| ----------------- | -------------- | ------------------- |
| **MD5**           | ~160 billion/s | ~200 million/s      |
| **SHA-1**         | ~25 billion/s  | ~100 million/s      |
| **SHA-256**       | ~10 billion/s  | ~50 million/s       |
| **NTLM**          | ~130 billion/s | ~150 million/s      |
| **bcrypt ($2b$)** | ~180,000/s     | ~30,000/s           |
| **sha512crypt**   | ~2 million/s   | ~500,000/s          |
| **argon2**        | ~5,000/s       | ~1,000/s            |

> The difference between GPU and CPU is massive on fast algorithms (MD5, SHA). On slow algorithms (bcrypt, argon2), the gap narrows because they are designed to resist parallelism.

```bash
# Run your own benchmarks
hashcat -b
hashcat -b -m 0     # MD5 only
hashcat -b -m 1000  # NTLM only
john --test
```

## Online bruteforce {#online}

Online bruteforce targets remote services (SSH, FTP, HTTP, SMB). Speed is limited by the network and server-side protections.

### Hydra {#hydra}

**Hydra** is the reference tool for online bruteforce. It supports more than 50 protocols.

```bash
# Brute force SSH
hydra -l admin -P /usr/share/wordlists/rockyou.txt ssh://192.168.1.10

# Brute force SSH with username list
hydra -L users.txt -P passwords.txt ssh://192.168.1.10

# Brute force FTP
hydra -l anonymous -P wordlist.txt ftp://192.168.1.10

# Brute force web login (POST form)
hydra -l admin -P rockyou.txt 192.168.1.10 http-post-form \
  "/login:user=^USER^&pass=^PASS^:Invalid credentials"

# Brute force HTTP Basic Auth
hydra -l admin -P wordlist.txt 192.168.1.10 http-get /admin

# Brute force RDP
hydra -l administrator -P wordlist.txt rdp://192.168.1.10

# Limit threads and add delay (avoid lockout)
hydra -l admin -P wordlist.txt ssh://192.168.1.10 -t 4 -W 3
```

### Essential Hydra options

| Option | Description                          |
| ------ | ------------------------------------ |
| `-l`   | Single login                         |
| `-L`   | File of logins                       |
| `-p`   | Single password                      |
| `-P`   | File of passwords                    |
| `-t`   | Number of threads (default: 16)      |
| `-W`   | Delay between each attempt (seconds) |
| `-s`   | Custom port                          |
| `-f`   | Stop on first result found           |
| `-vV`  | Verbose mode                         |

### CrackMapExec {#cme}

**CrackMapExec** (CME) is specialized for Active Directory environments and Windows protocols.

```bash
# Password spraying on SMB
crackmapexec smb 192.168.1.0/24 -u users.txt -p 'Summer2024!'

# Brute force SMB
crackmapexec smb 192.168.1.10 -u admin -p wordlist.txt

# Brute force WinRM
crackmapexec winrm 192.168.1.10 -u users.txt -p passwords.txt

# Check credentials across the network
crackmapexec smb 192.168.1.0/24 -u 'admin' -p 'Password123'
```

### Medusa {#medusa}

An alternative to Hydra, modular and parallel.

```bash
# Brute force SSH
medusa -h 192.168.1.10 -u admin -P wordlist.txt -M ssh

# Brute force multiple hosts
medusa -H hosts.txt -u admin -P wordlist.txt -M ssh

# Brute force MySQL
medusa -h 192.168.1.10 -u root -P wordlist.txt -M mysql
```

## Wordlist generation {#wordlists}

The quality of the wordlist is often more decisive than raw computing power.

### CeWL {#cewl}

**CeWL** (Custom Word List generator) scrapes a website to extract relevant keywords — ideal for targeted attacks.

```bash
# Scrape a website for words (min 5 chars, depth 3)
cewl http://target.com -d 3 -m 5 -w cewl_wordlist.txt

# Include email addresses found
cewl http://target.com -d 3 -m 5 -e --email_file emails.txt -w words.txt

# Include metadata from documents
cewl http://target.com -d 3 -m 5 --meta --meta_file meta.txt -w words.txt
```

### CUPP {#cupp}

**CUPP** (Common User Passwords Profiler) generates a wordlist based on personal information about the target (first name, date of birth, pet, etc.).

```bash
# Interactive mode: answer questions about the target
cupp -i

# Download default wordlists
cupp -l

# Example output for "John", born "1990", pet "rex":
# john1990, John1990!, john_rex, rex1990, 1990john...
```

### Crunch {#crunch}

**Crunch** generates wordlists by combining characters.

```bash
# Generate all 6-char lowercase combinations (huge!)
crunch 6 6 abcdefghijklmnopqrstuvwxyz -o wordlist.txt

# Generate with pattern (@ = lowercase, , = uppercase, % = digit, ^ = special)
crunch 8 8 -t @@@@%%%% -o wordlist.txt
# Produces: aaaa0000, aaaa0001, ..., zzzz9999

# Charset from file
crunch 4 6 -f /usr/share/crunch/charset.lst mixalpha-numeric -o wordlist.txt
```

## Protections against bruteforce {#protections}

### Server-side (online bruteforce)

| Protection            | Mechanism                                   | Possible bypass                            |
| --------------------- | ------------------------------------------- | ------------------------------------------ |
| **Rate limiting**     | Limiting the number of requests per IP/time | IP rotation, proxies                       |
| **Account lockout**   | Locking the account after N failures        | Password spraying (1 password, N accounts) |
| **CAPTCHA**           | Human challenge after N failures            | Hard to bypass                             |
| **fail2ban**          | Banning the IP after N failures (iptables)  | IP rotation                                |
| **MFA**               | Second factor required                      | Makes bruteforce useless                   |
| **Progressive delay** | Growing wait time between attempts          | Very slow, often abandoned                 |

### Algorithm-side (offline bruteforce)

| Protection          | Mechanism                                                   |
| ------------------- | ----------------------------------------------------------- |
| **Salt**            | Prevents rainbow tables and grouped attacks                 |
| **Slow algorithms** | bcrypt, argon2, scrypt — a few thousand/s max               |
| **Pepper**          | Server-side secret added to the hash (not stored in the DB) |
| **Key stretching**  | Applying the hash function N times (PBKDF2)                 |

```bash
# fail2ban: example config for SSH
# /etc/fail2ban/jail.local
# [sshd]
# enabled = true
# port = ssh
# maxretry = 3
# bantime = 3600
# findtime = 600
```

## Going further {#next}

- [Hash cracking](/en/help/hacking/hashing) — identifying and cracking hashes (basics)
- [Passwords](/en/help/hacking/passwords) — storage, types of attacks and best practices
- [Toolkit](/en/help/hacking/tools) — overview of all the tools
- [Network attacks](/en/help/hacking/network) — MITM, sniffing and poisoning
