---
title: Set up a GoDaddy domain with GitHub Pages
description: Complete guide to linking your GoDaddy domain to your GitHub Pages site, with DNS and email configuration.
---

## Introduction {#intro}

**GoDaddy** is one of the largest domain name registrars in the world. This guide shows you how to set up your GoDaddy domain so it points to your GitHub Pages site, and how to configure professional emails.

### Prerequisites

- A GoDaddy account with a registered domain
- A GitHub Pages site already set up (see [our guide](/en/help/github/pages))
- Access to the control panel of your GitHub repository

## DNS configuration {#dns}

### Step 1: Access DNS management

1. Sign in to your [GoDaddy](https://godaddy.com) account
2. Click your username at the top right, then **My Products**
3. Find your domain in the list and click **DNS** next to it
4. You are now in the DNS manager

### Step 2: Configure the DNS records

#### For a root domain (example.com)

In the **Records** section, edit or add the following records:

**A records** (for the root domain):

Delete the existing A record pointing to the GoDaddy parking page, then add:

| Type | Name | Value           | TTL         |
| ---- | ---- | --------------- | ----------- |
| A    | @    | 185.199.108.153 | 600 seconds |
| A    | @    | 185.199.109.153 | 600 seconds |
| A    | @    | 185.199.110.153 | 600 seconds |
| A    | @    | 185.199.111.153 | 600 seconds |

> **Note**: The `@` symbol represents your root domain (example.com).

#### For a subdomain (www.example.com)

Edit or add a CNAME record:

| Type  | Name | Value                       | TTL    |
| ----- | ---- | --------------------------- | ------ |
| CNAME | www  | `<your-username>.github.io` | 1 hour |

> **Important**: Replace `<your-username>` with your GitHub username. Do not add a trailing dot.

### Step 3: Delete the default records

GoDaddy often creates default records that can interfere. Delete:

- The A records pointing to the GoDaddy parking IP (usually 184.168.x.x)
- The "www" CNAME record if it points to "@" or to another destination

### Step 4: Configure GitHub Pages

1. Go to your GitHub repository
2. Click **Settings** > **Pages**
3. In the **Custom domain** section, enter your domain:
    - For the root domain: `example.com`
    - For the subdomain: `www.example.com`
4. Click **Save**
5. Wait for the DNS check to complete (this can take a few minutes)
6. Once verified, check **Enforce HTTPS** to enable the free SSL certificate

### Step 5: Check the configuration

1. Wait 10-30 minutes for DNS propagation (it can take up to 48 hours in rare cases)
2. Visit your domain in a browser
3. Your GitHub Pages site should appear
4. Check that HTTPS works (green padlock in the address bar)

## Email configuration {#email}

### Option 1: Email Forwarding (free forwarding)

GoDaddy offers basic free email forwarding to redirect a limited number of addresses.

#### Setting up forwarding

1. In **My Products**, find your domain
2. Click **Email** or **Manage** in the Email section
3. Select **Email Forwarding**
4. Click **Create forwarding address**

**Example configuration:**

| Address to forward     | To                   |
| ---------------------- | -------------------- |
| contact@yourdomain.com | your.email@gmail.com |
| info@yourdomain.com    | your.email@gmail.com |

> **Limitation**: GoDaddy generally limits the number of free forwards (often to 100 per domain). Check your plan for details.

#### Manual MX record configuration

If automatic forwarding doesn't work, add the MX records manually in your DNS:

| Type | Name | Value                       | Priority | TTL    |
| ---- | ---- | --------------------------- | -------- | ------ |
| MX   | @    | smtp.secureserver.net       | 0        | 1 hour |
| MX   | @    | mailstore1.secureserver.net | 10       | 1 hour |

### Option 2: Microsoft 365 via GoDaddy (Paid)

GoDaddy offers Microsoft 365 (formerly Office 365) for full professional emails.

#### Subscription

1. In **My Products**, look for the **Microsoft 365** section
2. Click **Add** or **View plans**
3. Choose the right plan (Business Basic, Standard, Premium)
4. Complete the purchase and follow the setup instructions

#### Configuration

1. GoDaddy automatically configures the required DNS records
2. Access your webmail at [outlook.office.com](https://outlook.office.com)
3. Create your email addresses from the Microsoft 365 portal

#### IMAP/SMTP settings (Microsoft 365)

**IMAP (Incoming):**

- Server: `outlook.office365.com`
- Port: 993
- Security: SSL/TLS

**SMTP (Outgoing):**

- Server: `smtp.office365.com`
- Port: 587
- Security: STARTTLS
- Authentication: Yes

### Option 3: Google Workspace (formerly G Suite)

You can use Google Workspace with your GoDaddy domain to have Gmail with your custom address.

#### Setting up MX records for Google Workspace

In your GoDaddy DNS manager, add these MX records:

| Type | Name | Value                   | Priority | TTL    |
| ---- | ---- | ----------------------- | -------- | ------ |
| MX   | @    | ASPMX.L.GOOGLE.COM      | 1        | 1 hour |
| MX   | @    | ALT1.ASPMX.L.GOOGLE.COM | 5        | 1 hour |
| MX   | @    | ALT2.ASPMX.L.GOOGLE.COM | 5        | 1 hour |
| MX   | @    | ALT3.ASPMX.L.GOOGLE.COM | 10       | 1 hour |
| MX   | @    | ALT4.ASPMX.L.GOOGLE.COM | 10       | 1 hour |

Delete all other MX records before adding Google's.

### Catch-All configuration

GoDaddy doesn't offer a free Catch-All with simple forwarding. For a Catch-All:

1. **With Microsoft 365**: Set up a shared mailbox that receives all emails
2. **With Google Workspace**: Enable Catch-All routing in the Gmail settings
3. **Alternative**: Use an external service like [ImprovMX](https://improvmx.com) (free) or [Forward Email](https://forwardemail.net) (free)

#### Alternative with ImprovMX (Free with Catch-All)

1. Sign up on [ImprovMX](https://improvmx.com)
2. Add your domain
3. Configure the MX records in GoDaddy:

| Type | Name | Value            | Priority | TTL    |
| ---- | ---- | ---------------- | -------- | ------ |
| MX   | @    | mx1.improvmx.com | 10       | 1 hour |
| MX   | @    | mx2.improvmx.com | 20       | 1 hour |

4. Enable Catch-All in the ImprovMX settings
5. All emails will be forwarded to your main address

## Troubleshooting {#issues}

### The site doesn't show up

1. **Check DNS propagation**:
    - Use [DNS Checker](https://dnschecker.org) to verify that your DNS records have propagated
2. **Remove the GoDaddy parking page**:
    - Make sure you have deleted all A records pointing to the parking IPs
3. **Check the CNAME file**:
    - GitHub automatically creates a `CNAME` file in your repository
    - Don't delete it
4. **Disable the GoDaddy proxy**:
    - If you use the GoDaddy proxy, disable it for GitHub Pages

### HTTPS doesn't work

1. Wait 24 hours after the setup (the SSL certificate can take time)
2. Uncheck then re-check **Enforce HTTPS** in GitHub Pages
3. Clear your browser cache
4. Make sure you haven't enabled GoDaddy's SSL/TLS (disable it for GitHub Pages)

### Emails don't work

1. **Check the MX records** in the DNS manager
2. **Test the forwarding**: send an email to your custom address
3. **Check your spam folder**: the first email may be marked as spam
4. **Wait for propagation**: MX changes can take up to 48 hours
5. **Delete the old MX records**: make sure there is no conflict between several MX records

### "Domain's DNS record could not be retrieved" error

1. Wait a few minutes and try again
2. Check that the DNS records are correctly configured
3. Remove the custom domain in GitHub and set it up again
4. Make sure the domain is not in a grace period or suspended

### DNS doesn't propagate

GoDaddy can sometimes take a while to propagate changes:

1. Try lowering the TTL to 600 seconds (10 minutes) before making changes
2. After making the changes, wait at least 1 hour
3. Use `nslookup yourdomain.com` on the command line to check
4. Flush your computer's DNS cache: `ipconfig /flushdns` (Windows) or `sudo dscacheutil -flushcache` (Mac)

## Tips and best practices {#tips}

### Security

1. **Always enable HTTPS** on GitHub Pages
2. **Enable two-step verification** on your GoDaddy account
3. **Use domain privacy protection** to hide your personal information in WHOIS
4. **Turn off auto-renewal of paid options** if you don't use them

### Performance

1. **Use short TTLs** (600 seconds) during setup, then raise them to 3600-86400 once stable
2. **Configure both the apex domain** (@) and the www subdomain for better compatibility
3. **Disable unused services** such as GoDaddy's parking or website builder

### Organization

1. **Document your DNS configuration** for future reference
2. **Create email aliases** for different purposes (contact, support, hello, etc.)
3. **Watch your domain's expiration date** so you don't lose it

### Savings

1. **Only buy what you need**: GoDaddy often pushes many upsells
2. **Compare email prices**: Microsoft 365 through GoDaddy can cost more than buying it directly
3. **Use free alternatives** like ImprovMX for email forwarding with Catch-All

## Recap {#summary}

**DNS configuration:**

- 4 A records pointing to GitHub Pages
- 1 CNAME record for www
- GoDaddy parking records deleted
- Custom domain configured in GitHub Pages
- HTTPS enabled

**Email configuration:**

- Email forwarding or paid service set up
- MX records correctly defined
- Aliases created (contact@, info@, etc.)

Your site is now accessible through your GoDaddy domain with professional emails! 🎉

## Resources {#resources}

- [Official GoDaddy DNS documentation](https://www.godaddy.com/help/manage-dns-680)
- [GitHub Pages Custom Domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)
- [DNS Checker](https://dnschecker.org) - Check DNS propagation
- [ImprovMX](https://improvmx.com) - Free email forwarding service with Catch-All
- [Set up Cloudflare](/en/help/github/configuration/cloudflare) - Delegate your DNS to Cloudflare for the CDN and DDoS protection
- [SSL Checker](https://www.sslshopper.com/ssl-checker.html) - Check the SSL certificate
