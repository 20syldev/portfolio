---
name: "Python API"
description: "Former Python API that preceded my Node.js API."
longDescription: "First version of my personal API, built in Python with Flask. Replaced by the current Node.js API. Public endpoints with no limits."
---

## About {#about}

This Python API was the first version of my personal API, before it was rewritten in Node.js.
It offered public endpoints with no usage limits and 24/7 availability.

## Features {#features}

The API was built with **Flask** and offered several endpoints reachable through standard HTTP requests:

- Secure token generation
- Retrieval of various data
- All endpoints were public with no request limits
- Hosted 24/7 with dedicated documentation

## Usage examples {#usage}

The API could be consumed from several languages:

- **Python**: with the `requests` library
- **JavaScript**: with the native `fetch` API
- **Node.js**: with the `https` module

The source code is still available on [GitHub](https://github.com/20syldev/python-api) for browsing and learning.

## Why the migration to Node.js? {#migration}

The Python API was replaced by a Node.js version for several reasons:

- **Performance**: Node.js handles concurrent requests better thanks to its asynchronous model
- **NPM ecosystem**: access to a larger ecosystem of modules to add new features
- **Rate limiting**: the new version includes a rate limiting system (2000 requests/hour) for better stability
- **Documentation**: migration to VitePress for more complete and multilingual documentation

The current version is called [Moxon](/en/project/moxon): it is available at [api.moxon.dev](https://api.moxon.dev) with its documentation at [moxon.dev](https://moxon.dev).
