---
slug: markdown-images-to-slides
title: "Markdown Images & Diagrams in Presentations — Mermaid Slides"
h1: "Combine Markdown images and Mermaid diagrams in one presentation"
description: "Mix screenshots, photos, and Mermaid diagrams from one Markdown file into a full-screen presentation, PDF, or PowerPoint (.pptx). Understand sizing, remote image privacy, and export rules."
category: "Authoring"
order: 5
preset: "images"
summary: "Every Markdown image becomes a full-screen slide alongside your Mermaid diagrams in document order. Learn how sizing, multiple images per line, remote image privacy, and PowerPoint export work."
extension: "lightweight-markdown-preview"
related:
  - markdown-to-slides
  - mermaid-to-powerpoint
---

## How Markdown images become slides

Architecture reviews often pair text-based Mermaid diagrams with UI screenshots, benchmark plots, or whiteboard photos. Mermaid Slides parses standard `![alt text](image-url)` references in the exact order they appear in your Markdown file and interleaves them with diagram slides.

**Diagram: Local images stay inside the app origin and remote URLs fetch directly from their host**

```mermaid
---
title: "Image loading and export paths"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c5 fill:#DC262624,stroke:#EF4444,stroke-width:2px;
    Local["Local image<br/>━━━<br/>Same origin"] -->|"no outside request"| Viewer["Slide viewer<br/>━━━<br/>Aspect-ratio fit"]
    Remote["Remote host<br/>━━━<br/>External URL"] -->|"browser fetch"| Viewer
    Viewer -->|"PDF or PPTX"| Export["16:9 Export<br/>━━━<br/>CORS for PPTX"]
    class Local c1
    class Remote c5
    class Viewer c2
    class Export c3
```

## Example mixed deck

Put headings above images just as you do for diagrams. Multiple images on one line each become their own sequential slide.

````markdown
# System topology

```mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Edge["CDN Edge"] -->|"routes"| Worker["App Worker"]
    Worker -->|"reads"| Store["Object Store"]
    class Edge c1
    class Worker c2
    class Store c3
```

## NASA Virtual Environment workstation (1992)

![NASA Ames Virtual Environment workstation with VR headset and wired gloves (1992, NASA / Wade Sisler)](examples/assets/nasa-vr-workstation.jpg)
````

## Layout, security, and export behavior

| Aspect | Exact behavior |
| :--- | :--- |
| **Portrait and wide images** | Images scale inside the slide frame with aspect ratio preserved so tall portrait photos fit within the desktop viewport and 16:9 PDF pages without cropping or vertical overflow. |
| **Multiple images on one line** | Every image reference on a single Markdown line produces a separate slide in left-to-right order. |
| **Untrusted URLs and alt text** | Image URLs and alt text render strictly through React attributes so quotes or HTML tags in Markdown cannot inject scripts or event handlers. |
| **Broken images** | Missing or blocked images render an isolated error card for that slide so the remaining diagrams and images still display and export. |
| **PDF export** | The off-screen print deck waits for images to finish loading (up to 15 seconds) before opening the print dialog. |
| **PowerPoint (.pptx) export** | Embeds images onto white 16:9 slides. Remote images embed only when the remote host sends cross-origin (`CORS`) headers permitting browser canvas reads. |

## Privacy and offline image notes

- **Remote image requests:**
  - When your Markdown references an `https://` image URL, your browser requests that image directly from the remote host during viewing and again during PowerPoint export.
  - Mermaid Slides has no backend and never proxies or sees those requests.
- **Zero external requests:**
  - Place local image assets inside the extracted [offline zip package or Docker container](/guides/offline-and-docker/) and reference them with relative paths.
  - All slides then load and export with zero network calls outside `127.0.0.1`.
