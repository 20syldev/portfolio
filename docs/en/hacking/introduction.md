---
title: Introduction to ethical hacking
description: Legal framework, types of hackers, pentest methodology, bug bounty and CTF competitions to get started in offensive security.
---

## Disclaimer {#disclaimer}

> **This documentation is for educational purposes only.** Always obtain written authorization before testing a system. Unauthorized hacking is a criminal offense. The techniques presented here must be practiced exclusively within a legal framework: CTFs, personal labs, authorized pentests or bug bounty programs.

## What is ethical hacking? {#intro}

**Ethical hacking** (or offensive security) consists of using the same techniques as malicious attackers, but with **authorization** and with the goal of **improving the security** of a system. An ethical hacker identifies vulnerabilities before an attacker can exploit them.

This is also called a **pentest** (penetration test): a methodical assessment of the security of a system, a network or an application.

### Offensive vs defensive security

- **Offensive** (Red Team) — Simulating attacks to find flaws
- **Defensive** (Blue Team) — Protecting, detecting and responding to attacks
- **Purple Team** — Combining both approaches to improve the security posture

## Legal framework in France {#legal}

In France, fraudulent access to a computer system is governed by the **Penal Code**:

| Article     | Offense                                               | Maximum penalty    |
| ----------- | ----------------------------------------------------- | ------------------ |
| **323-1**   | Fraudulent access or persistence in an STAD           | 3 years + €100,000 |
| **323-2**   | Hindering the operation of an STAD                    | 5 years + €150,000 |
| **323-3**   | Introduction, deletion or modification of data        | 5 years + €150,000 |
| **323-3-1** | Possession of hacking tools without legitimate reason | 5 years + €150,000 |

> **STAD** = Système de Traitement Automatisé de Données (French legal term for an automated data processing system, i.e. a computer system).

**What makes a test legal:**

- A **written authorization** (mission letter, pentest contract)
- A **defined scope** (which systems, which methods, which period)
- A **report** delivered to the client with the findings

## Types of hackers {#types}

| Type              | Intent        | Legality      | Example                                        |
| ----------------- | ------------- | ------------- | ---------------------------------------------- |
| **White Hat**     | Protect       | Legal         | Pentester, security researcher, bug bounty     |
| **Grey Hat**      | Variable      | Gray area     | Finds a flaw without authorization, reports it |
| **Black Hat**     | Harm / profit | Illegal       | Data theft, ransomware, fraud                  |
| **Script Kiddie** | Variable      | Often illegal | Uses tools without understanding them          |
| **Hacktivist**    | Ideological   | Illegal       | Attacks motivated by convictions               |

## Pentest methodology {#methodology}

A professional penetration test follows a methodology structured in **five phases**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                         PENTEST METHODOLOGY                          │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌──────────────┐        ┌──────────────┐        ┌──────────────┐   │
│   │ 1. Recon-    │  ───>  │ 2. Scanning  │  ───>  │ 3. Exploit.  │   │
│   │    naissance │        │  Enumeration │        │              │   │
│   └──────────────┘        └──────────────┘        └───────┬──────┘   │
│                                                           │          │
│   ┌──────────────┐        ┌──────────────┐                │          │
│   │ 5. Report    │  <───  │ 4. Post-     │  <─────────────┘          │
│   │              │        │ exploitation │                           │
│   └──────────────┘        └──────────────┘                           │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### 1. Reconnaissance {#phase-recon}

Gathering information about the target without interacting with it directly (passive) or by interacting with it (active). OSINT, DNS, WHOIS, social networks.

### 2. Scanning and enumeration {#phase-scan}

Scanning ports, identifying services, detecting versions and potential vulnerabilities. Nmap, Gobuster, Nikto.

### 3. Exploitation {#phase-exploit}

Using the discovered vulnerabilities to gain access. SQL injection, service exploitation, weak passwords.

### 4. Post-exploitation {#phase-post}

Maintaining access, escalating privileges, pivoting to other systems, exfiltrating test data. Documenting what is accessible.

### 5. Report {#phase-report}

Writing a detailed report: vulnerabilities found, evidence, impact, remediation recommendations. This is the most important deliverable.

## Bug bounty {#bugbounty}

**Bug bounty** programs let security researchers report vulnerabilities in exchange for a financial reward. It is a legal and paid way to practice ethical hacking.

**Main platforms:**

| Platform      | Specificity                       |
| ------------- | --------------------------------- |
| **HackerOne** | Largest platform, major companies |
| **Bugcrowd**  | Large catalog of programs         |
| **YesWeHack** | European platform (French)        |
| **Intigriti** | European platform (Belgian)       |

> **Tip**: Always read the **program rules** (scope, out-of-scope, safe harbor) before starting.

## CTF competitions {#ctf}

**CTFs** (Capture The Flag) are computer security competitions. You solve challenges to find a "flag" (a string of characters). It is the best way to improve through practice.

**Platforms to practice on:**

| Platform        | Type       | Level                 | Specificity                              |
| --------------- | ---------- | --------------------- | ---------------------------------------- |
| **HackTheBox**  | Labs       | Intermediate/Advanced | Realistic virtual machines               |
| **TryHackMe**   | Guided     | Beginner              | Step-by-step paths, ideal to get started |
| **Root-Me**     | Challenges | All levels            | French platform, large catalog           |
| **OverTheWire** | Wargames   | Beginner              | Command-line challenges (Bandit)         |
| **VulnHub**     | VMs        | All levels            | Vulnerable machines to download          |

## Responsible disclosure {#disclosure}

When discovering a vulnerability outside of a bug bounty program:

1. **Do not exploit** the flaw beyond the proof of concept
2. **Contact the responsible party** (security@, security page, CTO)
3. **Give a reasonable deadline** (90 days is the standard) to fix it
4. **Do not disclose publicly** before the fix
5. **Document** the vulnerability clearly and constructively

> **Note**: In France, the ANSSI can act as an intermediary for vulnerability disclosure (article L.2321-4 of the Defense Code).

## Going further {#next}

- [Reconnaissance](/en/help/hacking/reconnaissance) — passive and active information gathering techniques
- [Scanning and enumeration](/en/help/hacking/scanning) — scanning ports and services with Nmap
- [Toolkit](/en/help/hacking/tools) — setting up your hacking environment
