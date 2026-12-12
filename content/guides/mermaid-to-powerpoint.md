---
slug: mermaid-to-powerpoint
title: "Mermaid to PowerPoint (PPT / PPTX) — Mermaid Slides"
h1: "Export Mermaid diagrams to PowerPoint (.pptx / PPT)"
description: "Convert Mermaid diagrams and Markdown images into 16:9 PowerPoint (.pptx) decks in your browser with editable slide titles and high-DPI graphics. Nothing is uploaded."
category: "Export"
order: 1
preset: "export"
summary: "Build 16:9 PowerPoint (.pptx / PPT) decks from Markdown Mermaid diagrams in your browser with editable slide titles and crisp high-DPI images. Files open in Microsoft PowerPoint, Google Slides, and Apple Keynote with zero uploads."
extension: "mermaid-slideshow"
related:
  - mermaid-to-pdf
  - markdown-images-to-slides
---

## How browser-local PowerPoint export works

Mermaid Slides builds `.pptx` files directly inside your browser using PptxGenJS. The app loads the PowerPoint builder on demand when you click **PowerPoint (.pptx)**, keeping initial page load fast and keeping your Markdown on your device.

**Diagram: Browser export renders each diagram in light mode and packages a .pptx deck**

```mermaid
---
title: "PowerPoint export pipeline"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Slides["Markdown slides<br/>━━━<br/>Titles and code"] -->|"light SVG render"| Canvas["PNG rasterizer<br/>━━━<br/>Up to 4096 px"]
    Canvas -->|"native titles & PNGs"| Builder["PptxGenJS builder<br/>━━━<br/>16:9 widescreen"]
    Builder -->|"browser download"| Deck["PowerPoint .pptx<br/>━━━<br/>Slides or Keynote"]
    class Slides c1
    class Canvas,Builder c2
    class Deck c3
```

## Export steps

1. Open [Mermaid Slides](/), then paste Markdown or choose a `.md` file from disk.
2. Select **Start Slideshow** to open the full-screen viewer.
3. Optional: open **Settings** in the viewer header and toggle **Show Titles** to include or omit slide headings in the `.pptx` file.
4. Open **Export PDF / PPTX** in the viewer header and select **PowerPoint (.pptx)**.
5. Wait for the browser to download `mermaid-slides.pptx` and open it in PowerPoint, Google Slides, or Keynote.

## Example Markdown input

Place a heading above each fenced `mermaid` block. Each heading becomes a native editable text box on that slide.

````markdown
# Checkout request flow

```mermaid
---
title: "Checkout API"
---
sequenceDiagram
    participant Browser
    participant API
    participant Ledger
    Browser->>API: Submit order
    API->>Ledger: Reserve inventory
    Ledger-->>API: Confirm hold
    API-->>Browser: Return order ID
```
````

## Slide format and compatibility

| Property | Export behavior |
| :--- | :--- |
| **Slide size** | Widescreen 16:9 (`13.333 × 7.5 in`), matching standard modern decks. |
| **Slide titles** | Native editable text boxes derived from the nearest preceding Markdown heading. |
| **Diagram graphics** | High-DPI PNG pictures rendered up to 3x natural size, capped at 4096 px per side, with SVG text labels (`htmlLabels: false`) for reliable canvas rendering. |
| **Slide background** | Always white with Mermaid light colors, even when your operating system uses dark mode. |
| **Target apps** | Tested for compatibility with Microsoft PowerPoint, Google Slides, and Apple Keynote. |
| **Failed slides** | Syntax errors or unreachable images export as isolated error cards so the remaining slides complete. |

## Limits and troubleshooting

- **Diagram shapes stay raster PNGs:**
  - Slide titles are editable native text.
  - Diagram boxes and arrows embed as crisp PNG images to preserve exact layout across PowerPoint, Google Slides, and Keynote.
  - Use [16:9 vector PDF export](/guides/mermaid-to-pdf/) when you need vector shapes and selectable diagram text.
- **Remote images require CORS headers:**
  - The browser fetches remote image URLs directly from their host during export.
  - PowerPoint export embeds a remote image only when that host permits cross-origin requests.
  - Local images served from an [offline package or Docker container](/guides/offline-and-docker/) embed without external requests.
- **Privacy boundary:**
  - Markdown parsing, rendering, and `.pptx` generation run locally in your browser with zero uploads.
  - Only remote image URLs referenced inside your Markdown trigger requests to those external image hosts.
