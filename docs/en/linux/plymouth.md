---
title: Customize the Linux Mint boot logo
description: Replace the Linux Mint logo shown at startup (Plymouth) with a custom image.
---

## Introduction {#intro}

**Plymouth** is the system that handles the boot splash screen on Linux Mint. It displays the animated logo while the machine boots and shuts down.

This guide explains how to replace the Mint logo with your own image.

## Prerequisites {#prerequisites}

- `sudo` access on the machine
- A ready-to-use **PNG** image (your custom logo)

## Theme structure {#structure}

The default theme is located in `/usr/share/plymouth/themes/mint-logo/`:

| File(s)                        | Role                                             |
| ------------------------------ | ------------------------------------------------ |
| `mint-logo.plymouth`           | Theme configuration file                         |
| `animation-0001.png` to `0036` | 36 frames of the animation shown at boot         |
| `throbber-0001.png` to `0030`  | 30 frames of the loading indicator               |
| `watermark.png`                | Small logo displayed at the bottom of the screen |
| `bgrt-fallback.png`            | BIOS/UEFI fallback image                         |

> **Key point**: The `animation-*.png` and `throbber-*.png` files determine what is actually displayed at boot, not the `Logo=` parameter of the `.plymouth` file.

## Steps {#steps}

All commands must be run from the theme directory:

```bash
cd /usr/share/plymouth/themes/mint-logo
```

### 1. Copy your image into the theme directory {#copy}

```bash
sudo cp ~/Downloads/your-logo.png /usr/share/plymouth/themes/mint-logo/
```

### 2. Back up the original logo {#backup}

```bash
sudo mv mint-logo.png mint-logo.png.bak
```

### 3. Create a transparent PNG to neutralize the watermark {#blank}

We create a transparent 1x1 pixel PNG that will be used to "erase" the watermark:

```bash
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==" | base64 -d | sudo tee blank.png > /dev/null
```

### 4. Replace the watermark {#watermark}

```bash
sudo cp blank.png watermark.png
```

### 5. Replace the animation frames {#animation}

**This step** is the one that actually changes the visual at boot:

```bash
for i in {0001..0036}; do sudo cp your-logo.png animation-$i.png; done
```

### 6. Replace the throbber frames {#throbber}

```bash
for i in {0001..0030}; do sudo cp your-logo.png throbber-$i.png; done
```

### 7. Apply the changes {#apply}

Plymouth is embedded in the initramfs. It must be rebuilt for the changes to take effect:

```bash
sudo update-initramfs -u
```

Reboot to see the result.

## Pitfalls to avoid {#pitfalls}

### What matters is the PNG files

The method tested and validated here consists of directly replacing the `animation-*.png` and `throbber-*.png` files. It is the sure way to change the visual at boot. Changing only the `Logo=` parameter in `mint-logo.plymouth` was not tested on its own, so its exact effect is not guaranteed.

### `sudo echo > file` does not work

The `>` redirection is performed by the current shell (your user), not by `sudo`. It will fail when writing into a root-owned directory:

```bash
# Does NOT work:
sudo echo "data" > /usr/share/plymouth/themes/mint-logo/blank.png

# Works:
echo "data" | sudo tee /usr/share/plymouth/themes/mint-logo/blank.png > /dev/null
```

### Replace all the visual elements

If you replace only the animation without touching the watermark and the throbber, leftovers of the old theme will remain visible.

## Restoring {#restore}

To go back to the original Mint theme:

```bash
cd /usr/share/plymouth/themes/mint-logo
sudo mv mint-logo.png.bak mint-logo.png
sudo apt reinstall plymouth-theme-mint-logo
sudo update-initramfs -u
```

Reinstalling the package restores all the original files (animation, throbber, watermark).

## Summary {#summary}

| Step                            | Main command                                                             |
| ------------------------------- | ------------------------------------------------------------------------ |
| Copy the image                  | `sudo cp your-logo.png /usr/share/plymouth/themes/mint-logo/`            |
| Back up the original            | `sudo mv mint-logo.png mint-logo.png.bak`                                |
| Create blank.png                | `echo "..." \| base64 -d \| sudo tee blank.png`                          |
| Neutralize the watermark        | `sudo cp blank.png watermark.png`                                        |
| Replace the animation (36 imgs) | `for i in {0001..0036}; do sudo cp your-logo.png animation-$i.png; done` |
| Replace the throbber (30 imgs)  | `for i in {0001..0030}; do sudo cp your-logo.png throbber-$i.png; done`  |
| Apply                           | `sudo update-initramfs -u`                                               |
