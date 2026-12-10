---
description: "X.509 certificate manager built on OpenSSL, by ZENETYS."
longDescription: "PKI manager developed and open-sourced by ZENETYS: a Bash CLI on top of OpenSSL, a Node.js API that exposes it over HTTP and a framework-free web interface to create, renew, revoke and download the certificates of several certificate authorities."
---

## About {#about}

ZPKI is a **PKI** (public key infrastructure) manager developed and open-sourced by [ZENETYS](https://www.zenetys.com), to administer its internal certificate authorities and those of its customers.
The tool is split into three layers: a **Bash CLI** that wraps OpenSSL, a **Node.js API** that exposes its actions over HTTP, and a **web interface** to drive everything from a browser.
I developed the interface and the API, the CLI being a team effort. A demo is available at [tools.zenetys.com/zpki](https://tools.zenetys.com/zpki/) and the code is published at [github.com/zenetys/zpki](https://github.com/zenetys/zpki).

![Demonstration of the ZPKI interface](/videos/zpki-demo.mp4)

## Why this project? {#why}

Managing a certificate authority by hand means chaining long `openssl` commands that are easy to get wrong: generate the key, write the configuration file, produce the CSR, sign it with the right extensions, update the index then regenerate the CRL — all while retyping the passphrase at every step.
The goal was therefore to:

- **wrap the OpenSSL sequences** behind named, reproducible and scriptable actions
- **give an overview** of a CA's certificates: status, dates, type, alternative names
- **delegate the everyday operations** — create, renew, revoke, download — to a web interface, without giving shell access to the server

## The CLI {#cli}

`zpki` is a Bash script that drives OpenSSL and materializes each authority in its own directory: its configuration, its key, its certificate, its CRL and a `ca.idz` index that lists the issued certificates.
The actions cover the whole lifecycle: `create-ca`, `ca-create-crt`, `ca-sign-csr`, `ca-update-crt`, `ca-revoke-crt`, `ca-disable-crt`, `ca-update-crl`, `ca-update-db`, as well as the `ca-dump-*` ones that extract a certificate, a CSR, a key or a PKCS#12 export.
The defaults can be overridden with environment variables: RSA 4096 bits, **SHA-256** digest, 366 days of validity and AES-256 encryption of the private keys.
Finally, `ca-list --json` outputs the CA's inventory in a machine-readable format — exactly what the API serves to the interface.

## The API {#api}

The API is an **Express** application using ES modules that serves the interface statically and translates each HTTP call into a CLI invocation: `/list`, `/create`, `/renew`, `/revoke`, `/disable`, `/subject-alt` and the `/download-*` family.
An authority corresponds to a **profile**, discovered by listing the directories that contain a `ca.idz` — the result is cached and the current profile is remembered in the session.
It implements no cryptographic logic of its own: all the PKI stays in the CLI, the API just exposes it cleanly.

## Security {#security}

The CA passphrase is the tool's sensitive point, and everything is built around it:

- **Validated before being accepted** — `ca-test-password` checks the passphrase, then it is kept **server-side** in the session and is never sent back to the browser
- **Automatically expired** — a configurable delay (ten minutes by default) removes it from the session, and the interface lock clears it immediately on demand
- **Passed through the environment** — passphrases reach OpenSSL through environment variables, never as a command-line argument where they would be visible in the process list
- **Controlled inputs** — the common name is validated by a regular expression and every argument passed to the shell is escaped before execution
- **Separated privileges** — in production, the service runs under a dedicated user that calls the CLI via `sudo -u` to the user that owns the data, with a sudoers rule restricted to the two scripts

## The interface {#ui}

The interface was completely rebuilt: the legacy Bootstrap version gave way to a **framework-free front end with no build step**, in static HTML, native ES modules and homemade CSS.
The code is split by responsibility — `core` for state, requests and theme, `components` for the table, modals and notifications, `features` for certificates, filters and the lock, `views` for each modal, `i18n` for translations.

- **Inventory** — a table listing status, common name, serial number, type, validity dates, downloads and actions; clicking a row opens the certificate's detail sheet
- **Search and filters** — combinable valid / expired / revoked / disabled filters and a search, whose state is reflected in the URL to be shared or reloaded
- **Multi-SAN creation** — common name, `DNS:` and `IP:` alternative names added as tags with format validation, server or user type, and validity window
- **Renewal** — regeneration of the existing certificate, with the option to regenerate the CSR too to take new SANs into account
- **Revocation and disabling** — confirmed by a modal, the CRL being regenerated right away
- **Session lock** — a padlock in the sidebar opens the passphrase prompt and lets you lock the interface again at any time
- **Downloads** — `.crt`, `.csr`, `.key`, `.p12` export protected by an export passphrase, the CA certificate and the CRL
- **Multi-CA** — a selector switches from one authority to another, the lock being reset on each change
- **Keyboard shortcuts** — `Alt+N` for a new certificate, `Alt+F` for the search, `Alt+U` and `Alt+L` for the lock, `Alt+C` to change CA, `Alt+D` to download, `Alt+K` for help, plus arrow-key navigation in the table
- **Bilingual and themes** — French and English translated client-side, light or dark theme following the system preference then the saved choice

![An authority's inventory: valid, expired, revoked and disabled statuses brought together by the filters, with the renew, disable and download actions on each row](/images/projects/zpki/inventory)

![A certificate's sheet: subject, issuing authority, serial number, alternative names, validity dates and downloads](/images/projects/zpki/detail)

## Deployment {#deploy}

Everything is configured through environment variables, in a `.env` file or directly in the systemd unit: listening address and port, base directory of the CAs, commands to invoke, expiration delays and trusted proxies.
The service is installed behind a reverse proxy, which allows serving it on the same origin as the other tools — this is how it appears in the built-in viewer of [Zenetys Tools](/en/project/zeportal).
A **demo mode** is also provided: it displays the passphrase to use in the interface, for a public demo instance.

## Tech stack {#tech}

The CLI is written in **Bash** on top of **OpenSSL**, the API in **Node.js** with **Express** (ES modules, express-session, cors and dotenv), and the interface in native HTML, CSS and JavaScript, with no dependency or bundler.
The project is released under the **MIT** license.

## Resources {#resources}

- **Source code** — [github.com/zenetys/zpki](https://github.com/zenetys/zpki), released as open source by ZENETYS
- **Live demo** — [tools.zenetys.com/zpki](https://tools.zenetys.com/zpki/)
