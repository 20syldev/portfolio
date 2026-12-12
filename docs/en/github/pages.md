---
title: Host a site on GitHub Pages
description: Step-by-step guide to deploying a static site with GitHub Pages.
---

## Introduction {#intro}

**GitHub Pages** is a free service from GitHub that lets you host static websites straight from a GitHub repository. It is perfect for portfolios, documentation, or any project that doesn't need a backend server.

Your site will be available at an address like `https://<your-username>.github.io/<repo-name>`.

### A few terms to know

Before you start, here are the terms you will come across:

- **Repository**: A project folder hosted on GitHub, containing all your files and the history of their changes.
- **Clone**: Copying a remote repository (on GitHub) to your computer to work on it locally.
- **Commit**: A save point for your changes. Each commit describes what you changed.
- **Push**: Sending your commits (your local save points) to GitHub to make them available online.
- **Branch**: A parallel version of your project. By default, you work on the `main` branch.

## With GitHub Desktop {#desktop}

This method uses **GitHub Desktop**, a graphical application that lets you manage your Git repositories without typing any commands.

### Step 1: Prepare your project

1. **Create the site files**:
    - Make sure you have a basic structure for your site, for example:

```
/index.html   (required)
/style.css    (optional)
/images/      (optional)
etc...
```

2. **Check your files**:
    - The `index.html` file must be in the root folder of your project. It is the default home file for GitHub Pages.

> **Tip**: If your main file isn't named `index.html`, GitHub Pages won't know which page to display by default.

### Step 2: Create a GitHub repository

1. Sign in to your GitHub account (or create one at [github.com](https://github.com)).
2. Click the **+** button at the top right, then **New Repository**.
3. Fill in the details:
    - **Repository Name**: Name your repository (e.g. `portfolio`).
    - **Public/Private**: Choose `Public` to host a site (GitHub Pages requires a public repository on a free account).
    - **Initialize Repository**: Check "Add a README file" if you want a starting point.
4. Click **Create Repository**.

### Step 3: Clone the repository with GitHub Desktop

1. Download and install **[GitHub Desktop](https://desktop.github.com/download)** if you haven't already.
2. Sign in with your GitHub account.
3. In GitHub Desktop, go to **File > Clone Repository**, or click the repository directly if it's your first one.
4. Choose the **GitHub.com** tab and select the repository you just created.
5. Select a local folder where the repository will be cloned.

> **Tip**: Remember the location of the cloned folder well, because that's where you will have to copy your files.

### Step 4: Add your site files to the local repository

1. Copy all your project files (index.html, styles, images, etc.) into the cloned folder.
2. In GitHub Desktop, the added files will appear under the **Changes** tab.
3. Add a commit message (e.g. "Add the site files") in the field at the bottom left.
    - You can select files one by one, or even the lines to commit, if you want to detail your **commits**.
4. Click **Commit to main** (or the branch you want).

### Step 5: Publish to GitHub

1. In GitHub Desktop, click **Push origin** to send your files to GitHub.

> Once the push is complete, your files are visible on your online GitHub repository.

### Step 6: Enable GitHub Pages

1. Go back to your online GitHub repository.
2. Click **Settings** (at the top right of the repository).
3. Scroll down to **Pages** (in the left sidebar).
4. In the **Build and Deployment** section, choose:
    - **Source**: `GitHub Actions`.
    - **Static HTML**: Select the **Static HTML** workflow, then `configure` and "**Commit Changes...**".
5. Go back to **Pages** and check "**Enforce HTTPS**".
6. A URL will be generated for your site (e.g. `https://<your-username>.github.io/portfolio`).

### Step 7: Check your site

- Wait a few minutes (the first deployment can take up to 5 minutes).
- Go to the provided URL to see your site online.
- If the page shows a 404 error, check that your `index.html` file is at the root of the repository.

## With the terminal (CLI) {#cli}

This method uses **Git on the command line**. It is faster once you get the hang of it, and requires no extra application apart from Git.

### Step 1: Prepare your project

1. **Create your site**:
    - Prepare a folder containing your HTML and CSS files and any other resources you need.
    - Make sure the `index.html` file is at the root of the folder (it is the default home page).

2. **Install Git**:
    - Download and install Git from [git-scm.com](https://git-scm.com/install).
    - Check the installation with the following command:

```bash
git --version
```

> If the command prints a version number (e.g. `git version 2.43.0`), Git is installed correctly.

### Step 2: Create a GitHub repository

1. Sign in to your GitHub account.
2. Click **+** (top right) > **New Repository**.
3. Give your repository a name (for example `portfolio`), choose `Public` and click the "Add a README file" option if you want a starting point.
4. Click **Create Repository**.

### Step 3: Initialize a local repository

1. **Go to your project locally**:
   Open a terminal in the folder containing your site files:

```bash
cd /path/to/portfolio
```

2. **Initialize Git**:
   If you haven't already, initialize a Git repository in this folder:

```bash
git init
```

3. **Add the files**:

```bash
git add .
```

> This command adds **all** the files in the folder to the next commit. If you want to add a specific file, use `git add index.html` for example.

4. **Create an initial commit**:

```bash
git commit -m "Initial commit"
```

5. **Link your local repository to the GitHub repository**:
   Replace `<your-username>` and `<repo-name>` with the appropriate values:

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
```

### Step 4: Push the files to GitHub

1. **Push the files to the remote repository**:

```bash
git branch -M main
git push -u origin main
```

> The first command renames your branch to `main` (the standard convention). The second one sends your files and links your local branch to the remote branch.

### Step 5: Enable GitHub Pages

1. Go to your online GitHub repository.
2. Click **Settings**.
3. In the **Pages** section (left menu), then **Build and Deployment**, configure:
    - **Source**: `GitHub Actions`.
    - **Static HTML**: Select the **Static HTML** workflow, then `configure` and "**Commit Changes...**".
4. Go back to **Pages** and check "**Enforce HTTPS**".
5. A URL will be generated to access your site (for example `https://<your-username>.github.io/my-website`).

### Step 6: Check your site

- Wait a few minutes for GitHub to deploy the files.
- Visit the generated URL to see your site.

### Step 7: Update your site

Every time you change your site, you just need to repeat these three commands:

```bash
git add .
git commit -m "Update the site"
git push
```

Your site will be automatically updated on GitHub Pages after each push.

## GitHub Actions workflow {#workflow}

For more advanced control over deployment, you can create a GitHub Actions workflow file. This file automates the deployment process on every push.

Create the `.github/workflows/deploy.yml` file in your repository:

```yml
name: Deploy Portfolio

on:
    push:
        branches: ["master"]

    workflow_dispatch:

permissions:
    contents: read
    pages: write
    id-token: write

concurrency:
    group: "pages"
    cancel-in-progress: false

jobs:
    deploy:
        environment:
            name: github-pages
            url: ${{ steps.deployment.outputs.page_url }}
        runs-on: ubuntu-latest
        steps:
            - name: Checkout
              uses: actions/checkout@v7
            - name: Setup Pages
              uses: actions/configure-pages@v6
            - name: Upload artifact
              uses: actions/upload-pages-artifact@v5
              with:
                  path: "."
            - name: Deploy to GitHub Pages
              id: deployment
              uses: actions/deploy-pages@v5
```

This workflow runs automatically on every push to the `master` branch. It downloads your code, configures GitHub Pages, and deploys the contents of the repository.

> **Note**: Adjust the branch name (`master` or `main`) to match your repository's configuration.

This example suits a static HTML site. For projects using a framework, see the dedicated guides: [Next.js](./workflows/next.md), [VitePress](./workflows/vitepress.md).

## Path issues {#paths}

### The problem with absolute paths

When your site is hosted at `https://<your-username>.github.io/<repo-name>`, you may run into problems with absolute paths in your code.

**Example of the problem:**

- Your site is hosted at: `https://johndoe.github.io/portfolio`
- You use an absolute path in your HTML: `<link rel="stylesheet" href="/style.css">`
- The browser will look for the file at: `https://johndoe.github.io/style.css`
- Whereas it should be at: `https://johndoe.github.io/portfolio/style.css`

The `/` at the start of the path points to the root of the domain (`github.io`), not to the root of your project.

### Possible solutions

#### Solution 1: Use relative paths

Replace all your absolute paths with relative ones:

```html
<!-- Instead of -->
<link rel="stylesheet" href="/style.css" />
<script src="/script.js"></script>
<img src="/images/logo.png" />

<!-- Use -->
<link rel="stylesheet" href="./style.css" />
<script src="./script.js"></script>
<img src="./images/logo.png" />
```

**Advantage**: Works everywhere, even locally.
**Drawback**: Can get complicated in subfolders (`../../style.css`).

#### Solution 2: Name the repository `<your-username>.github.io`

If you name your repository exactly like your username followed by `.github.io`, your site will be hosted directly at `https://<your-username>.github.io` with no subfolder.

**Example:**

- Repository name: `johndoe.github.io`
- Site URL: `https://johndoe.github.io/`

In this case, absolute paths starting with `/` work correctly because they point to the root of your site.

**Advantage**: Absolute paths work.
**Drawback**: You can only have one repository of this type per account, and the name isn't very descriptive.

#### Solution 3: Use a custom domain name (Recommended)

The best solution is to use your own domain name. It solves all path problems and gives your site a more professional look.

**Advantages:**

- Working absolute paths (the `/` points to the root of your domain)
- Custom, memorable URL (e.g. `https://firstname.com`)
- Ability to set up subdomains (e.g. `blog.firstname.com`)
- Professional emails (e.g. `contact@firstname.com`)
- Catch-all system to receive all the domain's emails

To set up a custom domain, see our detailed guides for the main providers:

- [Configuration with NameCheap](/en/help/github/configuration/namecheap)
- [Configuration with GoDaddy](/en/help/github/configuration/godaddy)
- [Configuration with OVH](/en/help/github/configuration/ovh)
- [Configuration with Cloudflare](/en/help/github/configuration/cloudflare)

### Summary

| Solution                | Absolute paths | Complexity | Professionalism |
| ----------------------- | -------------- | ---------- | --------------- |
| Relative paths          | No             | Low        | Medium          |
| `<user>.github.io` repo | -              | Low        | Medium          |
| **Custom domain**       | **Yes**        | **Medium** | **High**        |

> **Recommendation**: For a serious personal or professional project, invest in a domain name (about €10-15/year). It's inexpensive and brings many benefits.
