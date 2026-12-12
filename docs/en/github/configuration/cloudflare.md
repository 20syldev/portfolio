---
title: Set up a Cloudflare domain with GitHub Pages
description: Complete guide to linking your domain to your GitHub Pages site through Cloudflare, with DNS and email configuration.
---

## Introduction {#intro}

**Cloudflare** is a free, high-performance CDN (Content Delivery Network), security and DNS management service. Even if you bought your domain elsewhere (NameCheap, GoDaddy, OVH), you can use Cloudflare to manage your DNS and enjoy many benefits.

### Benefits of Cloudflare

- Ultra-fast, reliable DNS
- Free CDN to speed up your site
- Free DDoS protection
- Detailed analytics and statistics
- Free universal SSL certificate
- Email forwarding (via Email Routing, free)
- Modern, intuitive interface

### Prerequisites

- A domain registered with [NameCheap](/en/help/github/configuration/namecheap), [GoDaddy](/en/help/github/configuration/godaddy), [OVH](/en/help/github/configuration/ovh) or any other registrar
- A free Cloudflare account
- A GitHub Pages site already set up (see [our guide](/en/help/github/pages))
- Access to the control panel of your GitHub repository

## Initial Cloudflare setup {#setup}

### Step 1: Add your domain to Cloudflare

1. Create an account on [Cloudflare](https://dash.cloudflare.com/sign-up)
2. Once signed in, click **Add a Site**
3. Enter your domain name (example.com)
4. Click **Add site**
5. Select the **Free** plan
6. Click **Continue**

### Step 2: Scan the existing DNS records

1. Cloudflare will automatically scan your existing DNS records
2. Check that the important records were detected
3. Click **Continue**

### Step 3: Change the nameservers

Cloudflare will give you two nameservers (DNS servers), for example:

- `alice.ns.cloudflare.com`
- `bob.ns.cloudflare.com`

You need to set these nameservers at your registrar:

#### At NameCheap

1. Go to **Domain List** > **Manage**
2. Under **Nameservers**, select **Custom DNS**
3. Enter the two Cloudflare nameservers
4. Save

#### At GoDaddy

1. Go to **My Products** > **DNS**
2. Click **Change** next to Nameservers
3. Select **Enter my own nameservers**
4. Enter the two Cloudflare nameservers
5. Save

#### At OVH

1. In the customer area, go to **DNS servers**
2. Click **Change DNS servers**
3. Choose **Add a DNS server**
4. Enter the two Cloudflare nameservers
5. Remove the old OVH servers
6. Confirm

> **Important**: The nameserver change can take 2 to 48 hours to propagate.

### Step 4: Check the activation

1. Go back to Cloudflare
2. Click **Done, check nameservers**
3. Cloudflare will check periodically and email you when your site is active
4. Once active, you will see **Status: Active** in your dashboard

## DNS configuration {#dns}

Once your domain is active on Cloudflare, configure the DNS for GitHub Pages.

### Step 1: Access the DNS settings

1. In your Cloudflare dashboard, click your domain
2. Go to the **DNS** > **Records** tab

### Step 2: Configure the records

#### For a root domain (example.com)

Delete the existing A records, then add:

**A records** (for the root domain):

Click **Add record** for each record:

| Type | Name | IPv4 address    | Proxy status    | TTL  |
| ---- | ---- | --------------- | --------------- | ---- |
| A    | @    | 185.199.108.153 | DNS only (gray) | Auto |
| A    | @    | 185.199.109.153 | DNS only (gray) | Auto |
| A    | @    | 185.199.110.153 | DNS only (gray) | Auto |
| A    | @    | 185.199.111.153 | DNS only (gray) | Auto |

> **IMPORTANT**: The **Proxy status** must be set to **DNS only** (gray cloud), NOT **Proxied** (orange cloud). GitHub Pages doesn't work with the Cloudflare proxy enabled.

#### For a subdomain (www.example.com)

Add a CNAME record:

| Type  | Name | Target                      | Proxy status    | TTL  |
| ----- | ---- | --------------------------- | --------------- | ---- |
| CNAME | www  | `<your-username>.github.io` | DNS only (gray) | Auto |

> **Important**: Replace `<your-username>` with your GitHub username.

### Step 3: Configure GitHub Pages

1. Go to your GitHub repository
2. Click **Settings** > **Pages**
3. In the **Custom domain** section, enter your domain:
    - For the root domain: `example.com`
    - For the subdomain: `www.example.com`
4. Click **Save**
5. Wait for the DNS check to complete
6. Once verified, check **Enforce HTTPS** to enable the free SSL certificate

### Step 4: SSL/TLS configuration on Cloudflare

1. In Cloudflare, go to **SSL/TLS**
2. Select the **Full** or **Full (strict)** mode
    - **Full**: Cloudflare connects to GitHub over HTTPS (self-signed certificate accepted)
    - **Full (strict)**: Requires a valid certificate on GitHub (recommended once HTTPS is enabled)

> **Note**: Do NOT use the "Flexible" mode, as it can cause redirect loops.

### Step 5: Check the configuration

1. Wait a few minutes for propagation
2. Visit your domain in a browser
3. Your GitHub Pages site should appear
4. Check that HTTPS works

## Email Routing {#email}

Cloudflare offers free **Email Routing**, which lets you forward your domain's emails to your personal address, with Catch-All support!

### Step 1: Enable Email Routing

1. In your Cloudflare dashboard, go to **Email** > **Email Routing**
2. Click **Get started**
3. Cloudflare will automatically create the required MX records
4. Click **Enable Email Routing**

### Step 2: Add a destination address

1. In **Destination addresses**, click **Add destination address**
2. Enter your personal email address (e.g. your.email@gmail.com)
3. Cloudflare will send a verification email
4. Click the link in the email to verify the address

### Step 3: Create routing rules

1. In **Routing rules**, click **Create address**
2. Create your addresses:

**Example configuration:**

| Custom address         | Action  | Destination          |
| ---------------------- | ------- | -------------------- |
| contact@yourdomain.com | Send to | your.email@gmail.com |
| info@yourdomain.com    | Send to | your.email@gmail.com |
| hello@yourdomain.com   | Send to | your.email@gmail.com |

### Step 4: Set up Catch-All

To receive all emails, even those sent to addresses you haven't set up:

1. In **Routing rules**, under **Catch-all address**
2. Enable **Catch-all**
3. Select the **Send to** action and choose your destination address
4. Click **Save**

> **Example**: With Catch-All enabled, emails sent to `anything@yourdomain.com` will all be forwarded to your main address.

### Automatic MX record check

Cloudflare automatically configures these MX records:

| Type | Name | Mail server              | Priority | TTL  |
| ---- | ---- | ------------------------ | -------- | ---- |
| MX   | @    | route1.mx.cloudflare.net | 60       | Auto |
| MX   | @    | route2.mx.cloudflare.net | 87       | Auto |
| MX   | @    | route3.mx.cloudflare.net | 61       | Auto |

### Sending emails with your domain

**Email Routing** only lets you RECEIVE emails, not send them. To send emails with your domain:

#### Option 1: Gmail with "Send mail as"

1. In Gmail, go to **Settings** > **Accounts and Import**
2. Under **Send mail as**, click **Add another email address**
3. Enter your custom address (e.g. contact@yourdomain.com)
4. Use an SMTP service such as:
    - **SendGrid** (free up to 100 emails/day)
    - **Mailgun** (free up to 5,000 emails/month)
    - **Amazon SES** (very cheap)

#### Option 2: Full email service (paid)

- **Google Workspace**: ~€6/month (professional Gmail with your domain)
- **Microsoft 365**: ~€5/month
- **ProtonMail**: ~€5/month (privacy-focused)

## Advanced Cloudflare features {#advanced}

### Page Rules

You can create rules to improve your site:

1. Go to **Rules** > **Page Rules**
2. Create a rule to force HTTPS:
    - URL: `http://yourdomain.com/*`
    - Setting: **Always Use HTTPS**

### Caching

1. Go to **Caching** > **Configuration**
2. Set the **Browser Cache TTL** to suit your needs
3. Enable **Respect Existing Headers** so GitHub Pages handles the cache

### Analytics

Cloudflare provides detailed analytics for free:

- Unique visitors
- Bandwidth used
- Requests by country
- Threats blocked
- And more

## Troubleshooting {#issues}

### The site doesn't show up

1. **Check the Proxy status**: It MUST be "DNS only" (gray), not "Proxied" (orange)
2. **Check the nameservers**: Use [DNS Checker](https://dnschecker.org) to confirm that the Cloudflare nameservers are active
3. **Wait for propagation**: It can take up to 48 hours after the nameserver change
4. **Check the CNAME file**: GitHub automatically creates a `CNAME` file in your repository

### Redirect loop

If you get "ERR_TOO_MANY_REDIRECTS":

1. Go to **SSL/TLS** > **Overview**
2. Change the mode to **Full** or **Full (strict)**
3. Make sure **Enforce HTTPS** is enabled in GitHub Pages
4. Clear your browser cache

### HTTPS doesn't work

1. Check that **Enforce HTTPS** is enabled in GitHub Pages
2. Wait 24 hours for the SSL certificate to be generated
3. Check the SSL/TLS mode in Cloudflare (must be Full or Full strict)
4. Uncheck then re-check "Enforce HTTPS" in GitHub

### Emails don't work

1. **Check that Email Routing is enabled** in Cloudflare
2. **Check the destination address**: it must be verified (confirmation email)
3. **Test with an external email**: send from Gmail or another provider
4. **Check your spam folder**: the first email may be marked as spam
5. **Check the logs**: Go to Email > Email Routing > Activity log

### The orange proxy doesn't work

GitHub Pages **doesn't work** with the Cloudflare proxy (orange cloud). You MUST use "DNS only" (gray cloud).

If you need the proxy features:

- Use **Cloudflare Workers** for advanced features
- Or host your site elsewhere (Netlify, Vercel, etc.) on platforms that support the Cloudflare proxy

## Tips and best practices {#tips}

### Security

1. **Enable two-step verification** on your Cloudflare account
2. **Set up SPF and DKIM** to improve email deliverability
3. **Use the "Full (strict)" SSL/TLS mode** once HTTPS is enabled on GitHub
4. **Enable DNSSEC** for extra security (in DNS > Settings)

### Performance

1. **Use Auto TTL** for DNS records
2. **Enable "Minify"** in **Speed > Optimization** for HTML, CSS, JS
3. **Enable "Auto Minify"** to reduce file sizes
4. **Use "Brotli"** for better compression

### Organization

1. **Document your DNS configuration** in a file or notes
2. **Use Email Routing with Catch-All** so you never miss an email
3. **Create several addresses** for different purposes (contact, support, hello, etc.)
4. **Watch the Analytics** to understand your site's traffic

### Savings

1. **The Free plan is more than enough** for a GitHub Pages site
2. **Email Routing is free** and unlimited
3. **The Cloudflare CDN is free** and very fast
4. **No need for a paid plan** unless you have very specific needs

## Benefits of Cloudflare {#advantages}

- **Ultra-fast DNS** (1.1.1.1 is the fastest public DNS in the world)
- **Free Email Routing with Catch-All**
- **Detailed analytics** on traffic
- **Free DDoS protection**
- **Universal SSL** (although GitHub already provides HTTPS)
- **Modern interface** that is easy to use
- **Full API** for automation
- **Worldwide support** with datacenters in 300+ cities

## Recap {#summary}

**DNS configuration:**

- Nameservers changed at your registrar
- 4 A records pointing to GitHub Pages (gray cloud)
- 1 CNAME record for www (gray cloud)
- Custom domain configured in GitHub Pages
- HTTPS enabled on GitHub Pages
- SSL/TLS mode "Full" or "Full (strict)" on Cloudflare

**Email configuration:**

- Email Routing enabled
- Destination address verified
- Routing rules created
- Catch-All configured

Your site is now accessible through your domain with Cloudflare and free professional emails! 🎉

## Resources {#resources}

- [Cloudflare DNS documentation](https://developers.cloudflare.com/dns/)
- [Email Routing documentation](https://developers.cloudflare.com/email-routing/)
- [GitHub Pages Custom Domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)
- [DNS Checker](https://dnschecker.org) - Check DNS propagation
- [Cloudflare Community](https://community.cloudflare.com) - Help forum
- [SSL Checker](https://www.sslshopper.com/ssl-checker.html) - Check the SSL certificate

- [Cloudflare Status](https://www.cloudflarestatus.com) - Cloudflare service status
