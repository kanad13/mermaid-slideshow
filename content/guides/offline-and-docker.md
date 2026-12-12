---
slug: offline-and-docker
title: "Run Mermaid Slides Offline or in Docker — Mermaid Slides"
h1: "Run Mermaid Slides offline with the zip package or Docker"
description: "Deploy Mermaid Slides behind a firewall or on an air-gapped laptop using the self-contained offline zip release or non-root GHCR Docker container bound to 127.0.0.1."
category: "Self-hosting"
order: 6
preset: ""
summary: "Run the exact same static Mermaid Slides app on 127.0.0.1 with zero external hosting requests. Choose the self-contained offline zip release or the non-root Docker container from GitHub Packages."
extension: "lightweight-markdown-preview"
related:
  - mermaid-to-powerpoint
  - markdown-images-to-slides
---

## Compare hosted web, offline zip, and Docker

All three channels serve the same static browser bundle with the same strict Content Security Policy and zero application backend. The difference is which host delivers the static files to your browser.

**Diagram: Offline zip and Docker serve the static app locally on loopback 127.0.0.1**

```mermaid
---
title: "Deployment channel trust boundaries"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Zip["Offline zip<br/>━━━<br/>Local launchers"] -->|"127.0.0.1"| Browser["Your browser<br/>━━━<br/>Zero external calls"]
    Docker["Docker image<br/>━━━<br/>Non-root Python"] -->|"127.0.0.1:3000"| Browser
    Browser -->|"exports locally"| Files["PDF & .pptx<br/>━━━<br/>Saved to disk"]
    class Zip,Docker c1
    class Browser c2
    class Files c3
```

| Channel | How static assets load | Network requests during use | Best fit |
| :--- | :--- | :--- | :--- |
| **Hosted web app** | Delivered by Cloudflare (CDN) and GitHub Pages (`mermaid-slides.com`). | Initial page load sends visitor IP to Cloudflare and GitHub Pages. Remote Markdown images fetch directly from their hosts. | Fast daily access with zero installation. |
| **Offline zip package** | Served from an extracted folder by bundled Python, Node.js, shell, or Windows launchers. | Zero external requests when Markdown uses only local or bundled images. | Air-gapped laptops, flights, and restricted corporate workstations. |
| **Docker container** | Served from the non-root `ghcr.io/kanad13/mermaid-slideshow` image. | Zero external requests after pulling the image when using local or bundled images. | Reproducible local containers and internal engineering environments. |

## Option 1: Offline zip package

1. Download the latest `mermaid-slides-offline-v*.zip` and matching `.sha256` file from [GitHub Releases](https://github.com/kanad13/mermaid-slideshow/releases/latest).
2. Verify the archive checksum before extracting.
3. Extract the zip and start one of the bundled launchers:

```bash
# macOS / Linux (auto-detects Python or Node.js)
./start-server.sh

# Or run a specific launcher directly
python3 start-server.py
node start-server.js
```

On Windows, run `start-server.bat`. Every launcher binds to `127.0.0.1` by default so other devices on the local network cannot read your slides. Pass `--host` only when you intentionally opt into broader network access.

## Option 2: Non-root Docker container

Pull and run the container from [GitHub Packages](https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow):

```bash
docker run --rm -p 127.0.0.1:3000:3000 ghcr.io/kanad13/mermaid-slideshow:latest
```

Open `http://127.0.0.1:3000` in your browser. Keep the `127.0.0.1:` host prefix in `-p` so Docker publishes port `3000` only to your local machine.

## Security invariants

- **Loopback default:**
  - Standalone Node.js and Python launchers listen on `127.0.0.1` by default.
  - Both launchers confine served paths strictly inside the extracted package folder and reject path traversal attempts.
- **Non-root container:**
  - The Docker image runs Python's HTTP server as user `nobody` and exits immediately on `docker stop`.
- **Content Security Policy:**
  - Web, offline zip, and Docker builds all ship the same build-time CSP restricting app scripts to `'self'` and static guide pages to `script-src 'none'`.
