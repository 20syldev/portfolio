---
title: Set up an OVH domain with GitHub Pages
description: Complete guide to linking your OVH domain to your GitHub Pages site, with DNS and email configuration.
---

## Introduction {#intro}

**OVH** (now **OVHcloud**) is a very popular European host and registrar, especially in France. This guide shows you how to set up your OVH domain so it points to your GitHub Pages site, and how to configure professional emails.

### Prerequisites

- An OVH account with a registered domain
- A GitHub Pages site already set up (see [our guide](/en/help/github/pages))
- Access to the control panel of your GitHub repository

## DNS configuration {#dns}

### Step 1: Access the DNS zone

1. Sign in to your [OVH customer area](https://www.ovh.com/manager/)
2. In the left menu, go to **Domain names**
3. Click your domain
4. Go to the **DNS zone** tab

### Step 2: Configure the DNS records

#### For a root domain (example.com)

In the DNS zone, you need to edit or add records.

**Delete the existing records:**

Delete the existing A records that point to OVH servers (usually IPs like 213.186.x.x or 91.121.x.x).

**Add the A records for GitHub Pages:**

Click **Add an entry** > **A**

| Type | Subdomain | Target          | TTL  |
| ---- | --------- | --------------- | ---- |
| A    | (empty)   | 185.199.108.153 | 3600 |
| A    | (empty)   | 185.199.109.153 | 3600 |
| A    | (empty)   | 185.199.110.153 | 3600 |
| A    | (empty)   | 185.199.111.153 | 3600 |

> **Note**: The empty subdomain represents your root domain (example.com).

#### For a subdomain (www.example.com)

Delete the existing CNAME record for "www" if there is one, then add:

Click **Add an entry** > **CNAME**

| Type  | Subdomain | Target                       | TTL  |
| ----- | --------- | ---------------------------- | ---- |
| CNAME | www       | `<your-username>.github.io.` | 3600 |

> **Important**:
>
> - Replace `<your-username>` with your GitHub username
> - Don't forget the trailing dot (`.`) at the end of the target for OVH

### Step 3: Confirm the changes

1. Check that all the records are correct
2. Click **Confirm** or **Apply the configuration**
3. OVH will display a message saying the changes will take effect within 4 to 24 hours

> **Tip**: In practice, OVH changes are often propagated within 10-30 minutes.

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

1. Wait 10-30 minutes for DNS propagation
2. Visit your domain in a browser
3. Your GitHub Pages site should appear
4. Check that HTTPS works (green padlock in the address bar)

## Email configuration {#email}

### Option 1: Email redirection (Free)

OVH offers free, unlimited email redirection, very handy for a portfolio or a personal site.

#### Setting up the redirection

1. In your OVH customer area, go to **Domain names**
2. Click your domain
3. Go to the **Emails** > **Redirections** tab
4. Click **Add a redirection**
5. Configure the redirection:

**Example configuration:**

| From (address to redirect) | To (destination)     |
| -------------------------- | -------------------- |
| contact@yourdomain.com     | your.email@gmail.com |
| info@yourdomain.com        | your.email@gmail.com |
| hello@yourdomain.com       | your.email@gmail.com |

#### Setting up a Catch-All

OVH makes it easy to set up a Catch-All:

1. In **Redirections**, click **Add a redirection**
2. For the source address, use: `*@yourdomain.com`
3. For the destination, enter: `your.email@gmail.com`
4. Confirm

> **Important**: All emails sent to any address of your domain will be forwarded to your main email.

#### MX records for redirections

OVH automatically configures the required MX records. Check in **DNS zone** that these records are present:

| Type | Subdomain | Target            | Priority | TTL  |
| ---- | --------- | ----------------- | -------- | ---- |
| MX   | (empty)   | mx1.mail.ovh.net. | 1        | 3600 |
| MX   | (empty)   | mx2.mail.ovh.net. | 5        | 3600 |
| MX   | (empty)   | mx3.mail.ovh.net. | 10       | 3600 |

### Option 2: MX Plan (Email Pro - Paid)

OVH offers **MX Plan** (about €1/month per address) for full professional emails with webmail.

#### Subscription

1. In the customer area, go to **Emails**
2. Click **Order** > **MX Plan**
3. Choose the number of accounts you need
4. Complete the order

#### Configuration

1. Once activated, go to **Emails** > **My email addresses**
2. Create your email accounts (e.g. contact@yourdomain.com)
3. Set the passwords
4. Access the webmail at [webmail.ovh.net](https://webmail.ovh.net)

#### IMAP/SMTP settings for MX Plan

To set up your email client (Thunderbird, Outlook, Apple Mail):

**IMAP (Incoming):**

- Server: `ssl0.ovh.net`
- Port: 993
- Security: SSL/TLS
- Username: your full email address

**SMTP (Outgoing):**

- Server: `ssl0.ovh.net`
- Port: 465 (SSL) or 587 (STARTTLS)
- Security: SSL/TLS
- Authentication: Yes
- Username: your full email address

### Option 3: Email Pro or Exchange (Professional)

For more advanced needs, OVH offers:

- **Email Pro**: Professional solution with 10 GB per account
- **Exchange**: Full Microsoft Exchange solution with shared calendar, contacts, etc.

These solutions cost more (€3-10/month per account) but offer more features.

### Option 4: External services (Google Workspace, etc.)

You can use Google Workspace or other services with your OVH domain.

#### Setting up MX records for Google Workspace

In your OVH DNS zone, delete the existing MX records and add:

| Type | Subdomain | Target                   | Priority | TTL  |
| ---- | --------- | ------------------------ | -------- | ---- |
| MX   | (empty)   | ASPMX.L.GOOGLE.COM.      | 1        | 3600 |
| MX   | (empty)   | ALT1.ASPMX.L.GOOGLE.COM. | 5        | 3600 |
| MX   | (empty)   | ALT2.ASPMX.L.GOOGLE.COM. | 5        | 3600 |
| MX   | (empty)   | ALT3.ASPMX.L.GOOGLE.COM. | 10       | 3600 |
| MX   | (empty)   | ALT4.ASPMX.L.GOOGLE.COM. | 10       | 3600 |

> **Note**: Don't forget the trailing dot (`.`) on each target.

## Troubleshooting {#issues}

### The site doesn't show up

1. **Check DNS propagation**:
    - Use [DNS Checker](https://dnschecker.org) to check propagation
    - Also use the OVH tool: **DNS zone** > **Check propagation**
2. **Check the A records**:
    - Make sure you have all 4 GitHub Pages IP addresses
    - Check that there are no old A records
3. **OVH DNS mode**:
    - Check that you are using OVH DNS and not external DNS
4. **GitHub CNAME file**:
    - Don't delete the `CNAME` file automatically created by GitHub

### HTTPS doesn't work

1. Wait 24 hours after the setup (the SSL certificate can take time)
2. Uncheck then re-check **Enforce HTTPS** in GitHub Pages
3. Clear your browser cache
4. Check that you don't have a forced HTTPS redirect in OVH (disable it for GitHub Pages)

### Emails don't work

1. **Check the MX records** in the DNS zone
2. **Check that the redirections are active** in the Emails > Redirections tab
3. **Test with an external email**: send an email from Gmail or another provider
4. **Check the logs**: OVH provides delivery logs in the customer area
5. **Check your spam folder**: the first email may be marked as spam
6. **Wait for propagation**: MX changes can take up to 24 hours

### "Domain's DNS record could not be retrieved" error

1. Wait a few minutes and try again
2. Check that the DNS records are correct (especially the trailing dot for CNAME)
3. Remove the custom domain in GitHub and set it up again
4. Check that the domain's DNS actually points to the OVH servers

### Slow DNS propagation

If propagation takes more than 4 hours:

1. Check that you are really using the OVH DNS servers:
    - Go to **DNS servers** (domain tab)
    - They must be of the type `dnsXX.ovh.net` and `nsXX.ovh.net`
2. If you recently changed DNS, wait 24-48 hours
3. Flush the local DNS cache:
    - Windows: `ipconfig /flushdns`
    - Mac: `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`
    - Linux: `sudo systemd-resolve --flush-caches`

### Read-only DNS zone

If you can't edit the DNS zone:

1. The domain may be in **external DNS mode** (using non-OVH DNS)
2. Go to **DNS servers** and re-enable the OVH DNS if needed
3. Wait 24-48 hours for full propagation

## Tips and best practices {#tips}

### Security

1. **Always enable HTTPS** on GitHub Pages
2. **Enable two-step verification** on your OVH account
3. **Enable WHOIS protection** to hide your personal information
4. **Set up an SPF record** to improve email deliverability:

In DNS zone, add a TXT record:

| Type | Subdomain | Value                          | TTL  |
| ---- | --------- | ------------------------------ | ---- |
| TXT  | (empty)   | v=spf1 include:mx.ovh.com ~all | 3600 |

### Performance

1. **Use a TTL of 3600** (1 hour) for a good balance between speed and flexibility
2. **Configure both apex and www** for better compatibility
3. **Enable DNSSEC** in OVH for extra security (optional)

### Organization

1. **Document your DNS changes** with comments (OVH allows it)
2. **Use the free redirection with Catch-All** to receive all emails
3. **Create aliases** for different purposes (contact, support, hello, etc.)
4. **Watch your domain's expiration date** in the customer area

### Savings

1. **OVH email redirection is free and unlimited**: take advantage of it!
2. **Compare MX Plan with alternatives** before subscribing
3. **Enable auto-renewal** so you don't lose your domain
4. **Take advantage of OVH promotions** when renewing

## OVH benefits {#advantages}

- **Free, unlimited email redirection** with Catch-All
- French-language interface
- Responsive customer support (phone, chat, tickets)
- DNS propagation is usually fast (10-30 minutes)
- Many advanced options (DNSSEC, DynHost, etc.)
- Competitive prices for .fr domain names
- European infrastructure (GDPR compliant)

## Recap {#summary}

**DNS configuration:**

- 4 A records pointing to GitHub Pages
- 1 CNAME record for www (with trailing dot)
- Old records deleted
- Custom domain configured in GitHub Pages
- HTTPS enabled

**Email configuration:**

- Redirections configured or MX Plan activated
- Catch-All configured (recommended)
- MX records checked
- SPF record added (optional but recommended)

Your site is now accessible through your OVH domain with professional emails! 🎉

## Resources {#resources}

- [OVH DNS Zone documentation](https://docs.ovh.com/fr/domains/editer-ma-zone-dns/)
- [OVH Email Redirection documentation](https://docs.ovh.com/fr/emails/guide-des-redirections-emails/)
- [GitHub Pages Custom Domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)
- [DNS Checker](https://dnschecker.org) - Check DNS propagation
- [MXToolbox](https://mxtoolbox.com) - Test MX records and email
- [Set up Cloudflare](/en/help/github/configuration/cloudflare) - Delegate your DNS to Cloudflare for the CDN and DDoS protection
- [SSL Checker](https://www.sslshopper.com/ssl-checker.html) - Check the SSL certificate
