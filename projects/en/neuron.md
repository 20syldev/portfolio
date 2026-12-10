---
description: "An interactive essay on neural networks, from ink to meaning, with no server."
longDescription: "An interactive essay on neural networks built with Next.js 16, React 19 and Tailwind CSS 4: a handwritten digit recognized live by a 784-256-256-10 network, then the attention of a transformer explained over the course of a fifteen-chapter essay. All the computation happens in the browser, in French and English."
---

## About {#about}

Neuron is an interactive essay on neural networks, published at [neuron.sylvain.sh](https://neuron.sylvain.sh) under the title "From ink to meaning".
It first shows how a network recognizes a hand-drawn digit, then how a transformer reads a sentence by deciding which words listen to each other.
Everything runs in the browser: no server, no account, no data sent. It replaces the old **digit** project, a small neural network in JavaScript that recognized handwritten digits.

## Structure of the essay {#essay}

The essay is made of a prologue, two parts, an interlude and an epilogue, and has fifteen numbered chapters, split between the two parts:

- **Part I, "See"** (chapters 1 to 4) — a perceptron recognizes a digit: the drawing, the image the network receives, the successive layers, then what a neuron is looking for
- **Interlude** — "What a fixed gaze cannot do": the perceptron reads each pixel at a fixed position and never compares two pixels with each other
- **Part II, "Read"** (chapters 5 to 15) — a transformer decides which words listen to each other, from the problem posed by the sentence and the attention graph to the cost of attention worked out on GPT-3
- **Epilogue** — What "il" learned, with references to go further

## Part I: a digit recognized live {#digit}

The drawing area accepts a mouse, a finger or a stylus, and the **784-256-256-10** network recomputes its prediction at every stroke.
The stroke is cropped into a 20 x 20 square, then placed in a 28 x 28 image so that its center of mass lands at the center, as with the MNIST dataset, before being reduced to 784 values between 0 and 1.

![An example stroke, the network's prediction and the ten output probabilities, with a confidence above 99.9%](/images/projects/neuron/digit)

The network can then be opened up:

- **Pixel values** — a magnifier that moves with the mouse or the arrow keys shows the values of a 6 x 6 pixel patch
- **Layer-by-layer activations** — the lit-up neurons of each hidden layer, out of 256, down to the ten output probabilities
- **Neuron inspector** — the 784 weights of a first-layer neuron laid back onto the 28 x 28 grid, filled dots for excitatory weights and rings for inhibitory ones

![The 784-256-256-10 network layer by layer: each dot is a neuron, its area is its activation, down to the digit chosen at the output](/images/projects/neuron/layers)

![A first-layer neuron (number 71): its 784 weights laid back onto the drawing grid, filled dots for what it excites, rings for what it inhibits](/images/projects/neuron/inspector)

Inference is hand-written in `src/lib/mlp.ts`, with no computation library. The weights are stored in `public/models/digit.bin`, as 16-bit little-endian integers at a 1e-4 scale, which makes 269,322 parameters loaded only once.

## Part II: attention {#attention}

The second part is built on a sentence split into thirteen words ("L'" and "qu'" counting separately): "L'animal n'a pas traversé le boulevard parce qu'il était trop fatigué / large" (in English, "The animal didn't cross the boulevard because it was too tired / wide"). Only the word-order chapter uses a different sentence.
A toggle changes the last word and shows how the attention of "il" moves from the animal to the boulevard.

![The attention graph of "il": the thickest arc leads to "animal" (72.4%), the second to "fatigué" (17.7%); the plate is deliberately inverted, dark in the light theme and light in the dark theme](/images/projects/neuron/attention)

The chapters take the attention grid apart step by step:

- **Mechanics** — query, key, value, dot product, softmax, then weighted sum
- **Attention grid** — 13 x 13 weights, each row always totaling 1
- **Word order** — two sentences with the same words in a different order
- **Several heads** — four illustrative heads reading the same sentence
- **Causal mask** — each word only looks backwards: everything that follows it is hidden
- **Layers and cost** — doubling the sentence quadruples the number of comparisons, worked out on GPT-3

![The 13 x 13 attention grid of the toy model: each row totals 100%, and the row of "il" (framed) concentrates its weight on "animal"](/images/projects/neuron/grid)

The model in this part is a toy model whose weights are set by hand to stay readable. The text says so, as it does for the illustrative nature of the heads.

## Navigation and interface {#interface}

A table of contents, a compact bar and a floating badge show the current chapter and the reading progress.
The graphic identity relies on a halftone dot pattern called Trame, and on a light or dark theme (next-themes).
The essay is available in **English** (served at `/`) and in **French** (served at `/fr/`), with the `Alt+L` shortcut to switch language.

On the first visit, a small script embedded in the page redirects to `/fr/` if the browser is set to French. A choice saved in `localStorage` always takes precedence afterwards.

## Tech stack {#tech}

Built with **Next.js 16** (App Router, static export), **React 19** and **strict TypeScript**, Neuron uses **Tailwind CSS v4** and **shadcn/ui** (new-york, Radix primitives via `radix-ui`).
On top of that come next-intl for the two languages (`localePrefix: "as-needed"`, no middleware), next-themes and lucide-react.
The Bricolage Grotesque, Manrope and Geist Mono fonts are self-hosted by `next/font/google` at build time.

The site is deployed to GitHub Pages by a GitHub Actions workflow on every push to `master`. Locally, `npm run dev` starts the server on `127.0.0.1:1535`, `npm run build` produces the static export in `out/` and `npm run check` chains `tsc`, ESLint and Prettier.
The project is released under the **BSD 3-Clause** license.
