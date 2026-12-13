---
slug: mermaid-to-pdf
title: "Mermaid to 16:9 Vector PDF — Mermaid Slides"
h1: "Export Mermaid diagrams to 16:9 vector PDF"
description: "Export Markdown Mermaid diagrams and images to numbered 16:9 landscape vector PDF slides with selectable text directly from your browser. No CLI or server required."
category: "Export"
order: 2
preset: "export"
summary: "Save clean, numbered PDF decks from Markdown Mermaid diagrams directly through your browser print dialog. Diagrams stay sharp at any zoom level and keep selectable text in Chrome and Edge."
extension: "mermaid-slideshow"
related:
  - mermaid-to-powerpoint
  - mermaid-12-elk-and-frontmatter
---

## How browser vector PDF export works

Mermaid Slides mounts an off-screen `.print-deck` tree with one `13.333 × 7.5 in` landscape page per slide. The app waits until every Mermaid diagram and image settles (up to a 15-second bound), then opens the browser print dialog so your browser writes native vector PDF pages locally.

**Diagram: Print export settles every slide in light mode before opening the browser print dialog**

```mermaid
---
title: "Vector PDF print pipeline"
---
sequenceDiagram
    participant Presenter
    participant Menu as Export menu
    participant PrintDeck as Off-screen print deck
    participant Dialog as Browser print dialog
    Presenter->>Menu: Choose Export PDF
    Menu->>PrintDeck: Mount 16:9 pages in light mode
    PrintDeck->>PrintDeck: Render SVG diagrams and load images
    PrintDeck->>Menu: Signal all slides settled
    Menu->>Dialog: Trigger window.print
    Dialog->>Presenter: Save numbered vector PDF
```

## Export steps and print settings

1. Open [Mermaid Slides](/), load or paste your Markdown file, and select **Start Presentation**.
2. Open **Export PDF / PPTX** in the viewer header and select **Save as PDF (via Print)**.
3. Choose **Save as PDF** as the destination in the print dialog.
4. Clear **Headers and footers** under **More settings** so only each slide's built-in page number appears.
5. Keep **Margins** at **Default** so each slide fills its 16:9 page cleanly.

## Browser support matrix

| Browser | Page geometry | Diagram fidelity | Recommended use |
| :--- | :--- | :--- | :--- |
| **Chrome and Edge** | Exact `13.333 × 7.5 in` (16:9 landscape) via `@page { size }`. | Vector SVG graphics with selectable diagram text. | Primary choice for sharp, searchable PDF decks. |
| **Firefox** | Exact `13.333 × 7.5 in` (16:9 landscape). | Vector SVG graphics. | Reliable alternative for 16:9 widescreen PDFs. |
| **Safari** | Ignores CSS `@page { size }` and prints onto the dialog's selected paper size. | Vector SVG graphics scaled to the chosen paper. | Use Chrome, Edge, or Firefox for exact 16:9 slides. |

## Example Markdown with Mermaid and page titles

Each heading above a fenced Mermaid block titles that PDF slide. Toggle **Show Titles** in viewer **Settings** to omit headings across the entire exported PDF.

````markdown
# Release deployment stages

```mermaid
---
title: "Tag release pipeline"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Tag["Git tag v*"] -->|"triggers CI"| Gate["Validation suite"]
    Gate -->|"publishes"| Channels["Web, zip & Docker"]
    class Tag c1
    class Gate c2
    class Channels c3
```
````

## Light mode guarantee and error handling

- **Always light output:**
  - Tailwind dark-mode styles exclude `.print-deck`, so OS dark mode never prints dark ink-heavy backgrounds.
  - Every diagram re-renders with Mermaid light colors for readable printing and screen sharing.
- **Isolated failures:**
  - Malformed Mermaid blocks and broken images print as clean error cards so the remaining slides complete.
- **Need editable slides for PowerPoint or Google Slides:**
  - Follow the [PowerPoint (.pptx) export guide](/guides/mermaid-to-powerpoint/) when teammates need editable slide titles in office tools.
