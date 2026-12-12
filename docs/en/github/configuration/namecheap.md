---
title: Set up a NameCheap domain with GitHub Pages
description: Complete guide to linking your NameCheap domain to your GitHub Pages site, with DNS and email configuration.
---

## Introduction {#intro}

**NameCheap** is a popular, affordable domain name registrar. This guide shows you how to set up your NameCheap domain so it points to your GitHub Pages site, and how to configure professional emails.

### Prerequisites

- A NameCheap account with a registered domain
- A GitHub Pages site already set up (see [our guide](/en/help/github/pages))
- Access to the control panel of your GitHub repository

## DNS configuration {#dns}

### Step 1: Access DNS management

1. Sign in to your [NameCheap](https://namecheap.com) account
2. Go to **Domain List**
3. Click **Manage** next to your domain
4. Go to the **Advanced DNS** tab

### Step 2: Configure the DNS records

You need to create several DNS records to point to GitHub Pages.

#### For a root domain (example.com)

Delete all existing A and CNAME records, then add:

**A records** (for the root domain):

| Type     | Host | Value           | TTL       |
| -------- | ---- | --------------- | --------- |
| A Record | @    | 185.199.108.153 | Automatic |
| A Record | @    | 185.199.109.153 | Automatic |
| A Record | @    | 185.199.110.153 | Automatic |
| A Record | @    | 185.199.111.153 | Automatic |

> **Note**: The `@` symbol represents your root domain (example.com).

#### For a subdomain (www.example.com)

Add a CNAME record:

| Type         | Host | Value                       | TTL       |
| ------------ | ---- | --------------------------- | --------- |
| CNAME Record | www  | `<your-username>.github.io` | Automatic |

> **Important**: Replace `<your-username>` with your GitHub username.

### Step 3: Configure GitHub Pages

1. Go to your GitHub repository
2. Click **Settings** > **Pages**
3. In the **Custom domain** section, enter your domain:
    - For the root domain: `example.com`
    - For the subdomain: `www.example.com`
4. Click **Save**
5. Wait for the DNS check to complete (this can take a few minutes)
6. Once verified, check **Enforce HTTPS** to enable the free SSL certificate

### Step 4: Check the configuration

1. Wait 10-30 minutes for DNS propagation (it can take up to 48 hours in rare cases)
2. Visit your domain in a browser
3. Your GitHub Pages site should appear
4. Check that HTTPS works (green padlock in the address bar)

## Email configuration {#email}

### Option 1: Email Forwarding (free forwarding)

NameCheap offers free email forwarding to redirect incoming emails to your personal address.

#### Setting up forwarding

1. In your NameCheap panel, go to **Domain List**
2. Click **Manage** next to your domain
3. In the **Advanced DNS** tab, find the **Mail Settings** section
4. Select **Email Forwarding**
5. Click **Add Forwarder**

**Example configuration:**

| Alias   | Forward To           |
| ------- | -------------------- |
| contact | your.email@gmail.com |
| info    | your.email@gmail.com |
| hello   | your.email@gmail.com |

#### Enabling Catch-All

Catch-All lets you receive all emails sent to any address of your domain:

1. In **Mail Settings**, enable the **Catch-All** option
2. Enter the destination email address (e.g. your.email@gmail.com)
3. Click **Save**

> **Example**: With Catch-All enabled, emails sent to `anything@yourdomain.com` will all be forwarded to your main address.

#### DNS records for email forwarding

NameCheap automatically configures the required MX records. Check that these records are present in **Advanced DNS**:

| Type      | Host | Value                | Priority | TTL       |
| --------- | ---- | -------------------- | -------- | --------- |
| MX Record | @    | mx1.privateemail.com | 10       | Automatic |
| MX Record | @    | mx2.privateemail.com | 10       | Automatic |

### Option 2: NameCheap Private Email (Paid)

To send and receive professional emails, NameCheap offers **Private Email** (about €1-2/month per mailbox).

#### Subscription

1. In your NameCheap panel, click your domain
2. Look for the **Email** section and click **Add email**
3. Choose the **Private Email** plan
4. Select the number of mailboxes you need
5. Complete the purchase

#### Configuration

1. Once activated, go to **Product List** > **Private Email**
2. Click **Manage** for your domain
3. Create your email addresses (e.g. contact@yourdomain.com)
4. Access your webmail at [privateemail.com](https://privateemail.com)

#### IMAP/SMTP settings

To set up your email client (Thunderbird, Outlook, Apple Mail):

**IMAP (Incoming):**

- Server: `mail.privateemail.com`
- Port: 993
- Security: SSL/TLS

**SMTP (Outgoing):**

- Server: `mail.privateemail.com`
- Port: 465 or 587
- Security: SSL/TLS
- Authentication: Yes

### Option 3: External services (Gmail, Google Workspace, etc.)

You can also use services like Google Workspace or Zoho Mail with your NameCheap domain. See those services' documentation for the MX records to set up.

## Troubleshooting {#issues}

### The site doesn't show up

1. **Check DNS propagation**:
    - Use [DNS Checker](https://dnschecker.org) to verify that your DNS records have propagated
2. **Check the A records**:
    - Make sure you have all 4 GitHub Pages IP addresses
3. **Check the CNAME file**:
    - GitHub automatically creates a `CNAME` file in your repository
    - Don't delete it

### HTTPS doesn't work

1. Wait 24 hours after the setup (the SSL certificate can take time)
2. Uncheck then re-check **Enforce HTTPS** in GitHub Pages
3. Clear your browser cache

### Emails don't work

1. **Check the MX records** in Advanced DNS
2. **Test the forwarding**: send an email to your custom address
3. **Check your spam folder**: the first email may be marked as spam
4. **Wait for propagation**: MX changes can take up to 24 hours

### "Domain's DNS record could not be retrieved" error

1. Wait a few minutes and try again
2. Check that the DNS records are correctly configured
3. Remove the custom domain in GitHub and set it up again

## Tips and best practices {#tips}

### Security

1. **Always enable HTTPS** on GitHub Pages
2. **Enable two-step verification** on your NameCheap account
3. **Use WhoisGuard** (free privacy protection with NameCheap) to hide your personal information

### Performance

1. **Use Automatic TTL** for DNS records (NameCheap optimizes it automatically)
2. **Configure both the apex domain** (@) and the www subdomain for better compatibility

### Organization

1. **Document your DNS configuration** for future reference
2. **Set up Catch-All** so you never miss an email
3. **Create email aliases** for different purposes (contact, support, hello, etc.)

## Recap {#summary}

**DNS configuration:**

- 4 A records pointing to GitHub Pages
- 1 CNAME record for www
- Custom domain configured in GitHub Pages
- HTTPS enabled

**Email configuration:**

- Email forwarding or Private Email set up
- Catch-All enabled to receive all emails
- Aliases created (contact@, info@, etc.)

Your site is now accessible through your custom domain with professional emails! 🎉

## Resources {#resources}

- [Official NameCheap documentation](https://www.namecheap.com/support/knowledgebase/)
- [GitHub Pages Custom Domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)
- [DNS Checker](https://dnschecker.org) - Check DNS propagation
- [SSL Checker](https://www.sslshopper.com/ssl-checker.html) - Check the SSL certificate
- [Set up Cloudflare](/en/help/github/configuration/cloudflare) - Delegate your DNS to Cloudflare for the CDN and DDoS protection
