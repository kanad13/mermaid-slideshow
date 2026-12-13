---
slug: mermaid-presentations
title: "Mermaid Presentations from Markdown — Mermaid Slides"
h1: "Build and present Mermaid presentations from Markdown"
description: "How to structure clear, diagram-first Mermaid presentations from plain Markdown files, present full-screen, and share clean PDF or PowerPoint handouts."
category: "Authoring"
order: 3
preset: "presentation"
summary: "Structure clear, diagram-first Mermaid presentations in plain Markdown for architecture reviews and technical talks, then present full-screen or export to PDF and PowerPoint."
extension: "mermaid-slideshow"
related:
  - markdown-to-slides
  - mermaid-to-powerpoint
---

## Present straight from the Markdown you already maintain

Design docs, architecture notes, and repository READMEs already hold your diagrams alongside written explanations. Mermaid Slides reads those `.md` files directly: each Mermaid block and each image becomes one slide titled by the heading above it, while your paragraphs and lists remain in the document for readers before or after the meeting.

Mermaid Slides is designed for diagram-first presentations. If a talk consists mostly of bullet lists, long text slides, or custom slide layouts, a slide tool built for text-heavy decks will fit better.

**Diagram: A clear diagram-first presentation moves from context to detail, then exports cleanly**

```mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c4 fill:#D9770624,stroke:#F59E0B,stroke-width:1.5px;
    Context["1. System context<br/>━━━<br/>Flowchart"] --> Flow["2. Critical path<br/>━━━<br/>Sequence diagram"]
    Flow --> States["3. States & data<br/>━━━<br/>State or ER"]
    States --> Visuals["4. Real visuals<br/>━━━<br/>Images & charts"]
    Visuals --> Share["5. Present & share<br/>━━━<br/>Slides, PDF, .pptx"]
    class Context c1
    class Flow,States c2
    class Visuals c4
    class Share c3
```

## Structuring a clear Mermaid presentation

A diagram-first presentation works best when each slide answers one question and leaves detailed commentary in the surrounding Markdown notes for async readers.

1. **Start with system context:** Open with a high-level `flowchart` or `architecture-beta` diagram showing boundaries, actors, and external dependencies.
2. **Walk through the critical path:** Follow with a `sequenceDiagram` covering the main request, handshake, or failure-retry path.
3. **Show state or data ownership:** Add a `stateDiagram-v2` or `erDiagram` for lifecycle transitions, idempotency, or schema boundaries.
4. **Mix in real visuals when needed:** Drop a [Markdown image](/guides/markdown-images-to-slides/) of a dashboard, benchmark plot, or hardware setup right beside your diagrams in document order.
5. **Keep headings concise:** Write short Markdown headings above each block because the heading becomes the slide title on screen and the editable title box in PowerPoint export. Avoid repeating the same text in a Mermaid `title:` frontmatter field so slides never show stacked headings.

## Example architecture review presentation

Copy this three-slide Markdown file into [Mermaid Slides](/) or click **Try this example in Mermaid Slides** above to test it immediately.

````markdown
# System context: order ingestion

This narrative stays in the repository for async readers and does not clutter the live slide.

```mermaid
flowchart LR
    Client["Web & mobile clients"] -->|"HTTPS POST"| Gateway["API gateway"]
    Gateway -->|"publish event"| Queue["Order queue"]
    Queue -->|"consume batch"| Worker["Fulfillment worker"]
    Worker -->|"write ledger"| DB["Orders database"]
```

## Checkout request sequence

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Queue
    participant Worker
    Client->>Gateway: Submit order
    Gateway->>Queue: Enqueue order event
    Gateway-->>Client: 202 Accepted
    Queue->>Worker: Deliver batch
    Worker-->>Queue: Acknowledge commit
```

## Order fulfillment lifecycle

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Validated: schema ok
    Received --> Rejected: invalid payload
    Validated --> Fulfilled: payment & stock reserved
    Validated --> Failed: downstream timeout
    Fulfilled --> [*]
    Rejected --> [*]
    Failed --> [*]
```
````

## Live presentation and handout checklist

- **Preview every slide in Grid View before sharing your screen:** Open **Grid** in the viewer header to verify diagram readability and catch any syntax error card before the meeting starts.
- **Hide the header during talks:** Open **Settings** and turn on **Auto-hide Header** for a full-bleed canvas, or toggle **Show Titles** if you prefer unlabeled diagrams.
- **Navigate with the keyboard:** Move forward with `→` or `↓`, step back with `←` or `↑`, jump with `Home` or `End`, and press `ESC` to return to the editor with your Markdown intact.
- **Share a clean handout afterward:** Open **Export PDF / PPTX** to save a light-mode [PDF](/guides/mermaid-to-pdf/) or [PowerPoint (.pptx)](/guides/mermaid-to-powerpoint/) file directly from the same deck, or run the app privately via the [offline download or Docker container](/guides/offline-and-docker/).
