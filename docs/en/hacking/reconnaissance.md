---
title: Reconnaissance
description: Passive and active reconnaissance techniques — OSINT, WHOIS, DNS, Google dorks, Shodan and theHarvester for information gathering.
---

## Why reconnaissance? {#intro}

Reconnaissance is the **first phase** of a penetration test. The more information gathered about the target, the more effective the following phases will be. A pentester who neglects this step risks missing important attack surfaces.

> **Reminder**: These techniques must only be used in an authorized context. Passive reconnaissance is generally legal (public information), but active reconnaissance requires authorization.

### Passive vs active

| Criterion       | Passive reconnaissance           | Active reconnaissance              |
| --------------- | -------------------------------- | ---------------------------------- |
| **Interaction** | No direct interaction            | Direct interaction with the target |
| **Detectable?** | No                               | Yes (logs, IDS)                    |
| **Sources**     | Public information               | Responses from the target system   |
| **Examples**    | WHOIS, DNS, Google dorks, Shodan | Port scanning, ping sweep          |
| **Legality**    | Generally legal                  | Requires authorization             |

## OSINT {#osint}

**OSINT** (Open Source Intelligence) refers to gathering information from public sources. It is the basis of all passive reconnaissance.

Common sources:

- **Websites** of the target (pages, source code, HTML comments)
- **Social networks** (LinkedIn, Twitter, GitHub — employees, technologies used)
- **Public registries** (WHOIS, business registries)
- **Search engines** (Google, Bing, DuckDuckGo)
- **Archives** (Wayback Machine — past versions of sites)
- **Leak databases** (Have I Been Pwned — check whether credentials have leaked)

## WHOIS {#whois}

WHOIS provides information about a domain name's owner: name, organization, email, DNS servers, registration dates.

```bash
# Query domain registration information
whois example.com
```

```
Domain Name: EXAMPLE.COM
Registry Domain ID: 2336799_DOMAIN_COM-VRSN
Registrar: ICANN
Creation Date: 1995-08-14T04:00:00Z
Registrar Abuse Contact Email: abuse@icann.org
Name Server: A.IANA-SERVERS.NET
Name Server: B.IANA-SERVERS.NET
```

> **Note**: Many domains use a **privacy protection** service (WHOIS Guard) that masks the owner's information. GDPR data has also reduced the accessible information.

## DNS enumeration {#dns}

DNS is a goldmine of information: subdomains, mail servers, IP addresses. See also the [DNS documentation](/en/help/networking/dns) for the theory.

```bash
# Retrieve DNS records for a domain
dig example.com ANY

# Find name servers
dig example.com NS

# Find mail servers
dig example.com MX

# Reverse DNS lookup (IP to hostname)
dig -x 93.184.216.34

# Query a specific DNS server
dig @8.8.8.8 example.com A
```

### Subdomain discovery

```bash
# Enumerate subdomains with host
host -t A www.example.com
host -t A mail.example.com
host -t A vpn.example.com

# Automated DNS enumeration
dnsenum example.com

# Brute force subdomains with a wordlist
dnsenum --enum -f /usr/share/wordlists/subdomains.txt example.com
```

Subdomains often reveal internal services: `dev.`, `staging.`, `admin.`, `vpn.`, `mail.`, `internal.`.

### Zone transfer {#zone-transfer}

A misconfigured DNS zone transfer can expose **all** of a domain's records:

```bash
# Attempt a zone transfer (often blocked, but worth trying)
dig axfr @ns1.example.com example.com
```

## Google dorks {#dorks}

**Google dorks** use advanced search operators to find specific information indexed by Google.

| Operator    | Usage                      | Example                 |
| ----------- | -------------------------- | ----------------------- |
| `site:`     | Restrict to a domain       | `site:example.com`      |
| `inurl:`    | Search in the URL          | `inurl:admin`           |
| `intitle:`  | Search in the page title   | `intitle:"index of"`    |
| `filetype:` | Search a file type         | `filetype:pdf`          |
| `ext:`      | Search by extension        | `ext:sql`               |
| `intext:`   | Search in the page content | `intext:"password"`     |
| `-`         | Exclude a term             | `site:example.com -www` |

### Practical examples

```
# Find login pages on a domain
site:example.com inurl:login OR inurl:admin

# Find exposed configuration files
site:example.com filetype:env OR filetype:xml OR filetype:conf

# Find directory listings
site:example.com intitle:"index of"

# Find exposed documents
site:example.com filetype:pdf OR filetype:xlsx OR filetype:docx

# Find Git repositories accidentally exposed
inurl:".git" intitle:"index of"

# Find exposed databases
filetype:sql "INSERT INTO" site:example.com
```

> **Database**: the [Google Hacking Database (GHDB)](https://www.exploit-db.com/google-hacking-database) lists thousands of dorks classified by category.

## Shodan {#shodan}

**Shodan** is a search engine that scans the Internet and indexes exposed services (open ports, banners, versions). Unlike Google, which indexes web content, Shodan indexes **network services**.

```bash
# Install Shodan CLI
pip install shodan

# Initialize with API key
shodan init YOUR_API_KEY

# Search for Apache servers in France
shodan search "apache country:FR"

# Get information about a specific IP
shodan host 93.184.216.34

# Count results for a query
shodan count "port:22 country:FR"
```

### Useful Shodan filters

| Filter      | Description        | Example                |
| ----------- | ------------------ | ---------------------- |
| `port:`     | Specific port      | `port:3389` (RDP)      |
| `country:`  | Country (ISO code) | `country:FR`           |
| `org:`      | Organization       | `org:"OVH SAS"`        |
| `product:`  | Software/service   | `product:nginx`        |
| `version:`  | Service version    | `version:7.4`          |
| `os:`       | Operating system   | `os:linux`             |
| `hostname:` | Hostname           | `hostname:example.com` |

## theHarvester {#theharvester}

**theHarvester** collects emails, subdomains, hostnames and IP addresses from public sources (search engines, DNS, certificates).

```bash
# Search for emails and subdomains from multiple sources
theHarvester -d example.com -b google,bing,crtsh,dnsdumpster

# Limit results
theHarvester -d example.com -b google -l 200

# Export results to XML
theHarvester -d example.com -b all -f results.xml
```

The most useful sources: `crtsh` (SSL certificates), `dnsdumpster`, `google`, `bing`, `linkedin`.

## OSINT on social networks {#social}

Professional social networks are valuable for reconnaissance:

- **LinkedIn** — Identify employees, the technologies used, open positions (which reveal the tech stack)
- **GitHub** — Employees' public repositories (source code, API keys forgotten in history, exposed `.env` files)
- **Twitter/X** — Technical communications, vulnerability announcements
- **Glassdoor** — Tech stack mentioned in job postings

```bash
# Search GitHub for accidentally committed secrets
# (Use tools like truffleHog or GitLeaks)
trufflehog github --org=example-org
```

## Active reconnaissance: overview {#active}

Active reconnaissance involves **direct interaction** with target systems. It requires authorization.

### Ping sweep

Identify active hosts on a network:

```bash
# Discover live hosts on a subnet (ICMP ping sweep)
nmap -sn 192.168.1.0/24

# Ping sweep with ARP (more reliable on local networks)
nmap -sn -PR 192.168.1.0/24
```

### Port scanning (overview)

Port scanning is detailed in the [Scanning and enumeration](/en/help/hacking/scanning) documentation. Quick overview:

```bash
# Quick scan of the most common ports
nmap -F 192.168.1.10

# Scan specific ports
nmap -p 22,80,443 192.168.1.10
```

## Practice: investigating a domain {#practice}

Step-by-step methodology for reconnaissance of a domain (in an authorized context):

1. **WHOIS** — `whois example.com` → owner, registrar, DNS servers
2. **DNS** — `dig example.com ANY` → A, MX, TXT, NS records
3. **Subdomains** — `dnsenum example.com` + `theHarvester -d example.com -b crtsh`
4. **Google dorks** — `site:example.com filetype:pdf`, `site:example.com inurl:admin`
5. **Shodan** — `shodan host <IP>` → exposed services, banners
6. **Social networks** — LinkedIn, GitHub → employees, tech stack
7. **Wayback Machine** — `web.archive.org` → past versions of the site, deleted pages
8. **Synthesis** — Compile the information into a structured document

## Going further {#next}

- [Scanning and enumeration](/en/help/hacking/scanning) — scan ports and identify services in detail
- [Web vulnerabilities](/en/help/hacking/web) — exploit the information gathered against web applications
- [Network attacks](/en/help/hacking/network) — network-level attack techniques
