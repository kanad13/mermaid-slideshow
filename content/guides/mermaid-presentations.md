---
slug: mermaid-presentations
title: "Mermaid Presentations from Markdown — Mermaid Slides"
h1: "Build and present Mermaid presentations from Markdown"
description: "How to build Mermaid presentations from Markdown, compare Mermaid Slides with Mermaid Chart, Marp, Slidev, and Reveal.js, and present or export locally."
category: "Authoring"
order: 3
preset: "presentation"
summary: "Structure diagram-first Mermaid presentations in plain Markdown for architecture reviews and technical talks. Compare Mermaid Slides with Mermaid Chart Presentations, Marp, Slidev, and Reveal.js to pick the right tool for your deck."
extension: "mermaid-slideshow"
related:
  - markdown-to-slides
  - mermaid-to-powerpoint
---

## Choosing a Mermaid presentation tool

Teams build Mermaid presentations in different ways depending on whether the slides come from existing engineering docs, custom text-heavy decks, or cloud-hosted editors. Pick the tool whose authoring model matches how you maintain your diagrams.

**Diagram: Your deck format decides which Mermaid presentation tool fits best**

```mermaid
---
title: "Choosing a Mermaid presentation tool"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c4 fill:#D9770624,stroke:#F59E0B,stroke-width:1.5px;
    classDef c5 fill:#DC262624,stroke:#EF4444,stroke-width:2px;
    Need["Presentation goal<br/>━━━<br/>Markdown deck"] -->|"existing docs & local export"| Slides["Mermaid Slides<br/>━━━<br/>Browser & offline"]
    Need -->|"prose & bullet slides"| Frameworks["Marp or Slidev<br/>━━━<br/>Slide frameworks"]
    Need -->|"hosted link sharing"| Cloud["Mermaid Chart<br/>━━━<br/>Cloud slide editor"]
    Need -->|"present inside editor"| Vscode["VS Code tools<br/>━━━<br/>Editor live deck"]
    class Need c1
    class Slides c3
    class Frameworks c2
    class Cloud c5
    class Vscode c4
```

| Tool | Price & license | Privacy & accounts | Setup & deployment | Slide model & exports |
| :--- | :--- | :--- | :--- | :--- |
| **Mermaid Slides** | Free, MIT open source (no paywalls or watermarks) | No accounts, backend, analytics, tracking, or uploads; Markdown stays on your device | Zero-install web app, offline zip (`127.0.0.1`), non-root Docker container, plus companion VS Code extensions | Automatic one slide per Mermaid block or image; local 16:9 vector PDF and `.pptx` PowerPoint export |
| **Mermaid Chart Presentations** | Freemium commercial SaaS | Cloud-hosted; requires account and uploads diagrams to vendor servers | Hosted web app and cloud add-ins | Markdown slides split by `----`; hosted share links and cloud exports |
| **Marp** | Open source (MIT) | Local CLI / VS Code execution | CLI or VS Code extension; requires custom plugin or setup for Mermaid | Markdown slides split by `---`; exports HTML, PDF, and `.pptx` |
| **Slidev** | Open source (MIT) | Local Node.js dev server or static deploy | Requires Node.js project (`npm init slidev`) | Markdown slides split by `---` with built-in Mermaid and Vue components; exports SPA, PDF, PNG, `.pptx` |
| **Reveal.js** | Open source (MIT) | Self-hosted or local static bundle | HTML/JS setup with Mermaid plugin | HTML sections or Markdown delimiters; web deck and browser print PDF |
| **PowerPoint / Keynote** | Commercial desktop / cloud suite | Desktop local file or cloud sync | Desktop Office app | Manual slides (paste exported images or import `.pptx` from Mermaid Slides) |

## Why teams choose Mermaid Slides

Most Mermaid presentation options force a trade-off: hosted editors lock workflows behind cloud accounts and paid tiers, while developer slide frameworks require Node.js toolchains and dedicated slide syntax. Mermaid Slides combines four guarantees in one tool:

- **Free and MIT open source:** Every viewer and export capability ships with no paywall, account gate, export watermark, or vendor lock-in.
- **Private by architecture:** Parsing, Mermaid 12 rendering, and PDF or PowerPoint generation run locally in your browser with no backend, analytics, tracking, cookies, or browser storage. On the hosted web app, standard CDN/host request metadata applies; running offline or in Docker with local images avoids all external requests.
- **One Markdown source of truth:** Present diagrams straight from existing design docs, ADRs, and READMEs without copying code into a separate slide deck or maintaining slide delimiters.
- **Flexible deployment and access:** Open the web app immediately at [mermaid-slides.com](/), run the [offline zip package or non-root Docker container](/guides/offline-and-docker/) bound to `127.0.0.1` behind a firewall, or pair with companion open-source VS Code extensions for in-editor presenting.

## When Mermaid Slides is the right fit — and when it is not

- **Use Mermaid Slides when:**
  - Your diagrams already live inside design docs, ADRs, RFCs, or repository READMEs and you want to present them without duplicating code into a separate slide tool.
  - You need a browser-local workflow with no account, no upload, and optional [offline zip or Docker](/guides/offline-and-docker/) execution behind a corporate firewall.
  - Stakeholders expect a [16:9 PowerPoint (.pptx)](/guides/mermaid-to-powerpoint/) or [vector PDF](/guides/mermaid-to-pdf/) handout generated straight from your Markdown file.
- **Choose another tool when:**
  - Most of your slides are bullet lists, paragraphs, or code walkthroughs without diagrams—Marp, Slidev, or the **Markdown Presentation Tool** VS Code extension fit prose-heavy talks better.
  - Reviewers must edit individual diagram boxes and connectors inside PowerPoint rather than updating Markdown source.
  - You need real-time multiplayer editing or hosted public deck URLs.

## Structuring a technical Mermaid presentation

A diagram-first presentation works best when each slide answers one architectural question and leaves detailed commentary in the surrounding Markdown prose for readers after the meeting.

1. **Start with system context:** Open with a high-level `flowchart` or `architecture-beta` diagram showing boundaries, actors, and external dependencies.
2. **Walk through the critical path:** Follow with a `sequenceDiagram` covering the main request, authentication handshake, or failure-retry path.
3. **Show state or data ownership:** Add a `stateDiagram-v2` or `erDiagram` for lifecycle transitions, idempotency, or schema boundaries.
4. **Mix in real screenshots when needed:** Drop a [Markdown image](/guides/markdown-images-to-slides/) of a dashboard, latency graph, or UI state right beside your diagrams in document order.
5. **Keep slide headings concise:** Write short Markdown headings above each block because the nearest preceding heading becomes the slide title on screen and the editable title box in PowerPoint export.

## Example architecture review presentation

Copy this three-slide Markdown file into [Mermaid Slides](/) or click **Try this example in Mermaid Slides** above to test it immediately.

````markdown
# System context: order ingestion

This narrative stays in the repository for async readers and does not clutter the live slide.

```mermaid
---
title: "Order ingestion context"
---
flowchart LR
    Client["Web & mobile clients"] -->|"HTTPS POST"| Gateway["API gateway"]
    Gateway -->|"publish event"| Queue["Order queue"]
    Queue -->|"consume batch"| Worker["Fulfillment worker"]
    Worker -->|"write ledger"| DB["Orders database"]
```

## Checkout request sequence

```mermaid
---
title: "Checkout request flow"
---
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
---
title: "Order state lifecycle"
---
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

## Live presentation checklist

- **Preview every slide in Grid View before sharing your screen:** Open **Grid** in the viewer header to verify diagram density, confirm readable labels, and catch any syntax error card before the meeting starts.
- **Hide chrome during talks:** Open **Settings** and turn on **Auto-hide Header** for a full-bleed canvas, or toggle **Show Titles** if your diagrams already carry titles inside YAML frontmatter.
- **Navigate with the keyboard:** Move forward with `→` or `↓`, step back with `←` or `↑`, jump with `Home` or `End`, and press `ESC` to return to the editor without losing your Markdown.
- **Leave behind a clean handout:** Use **Export PDF / PPTX** to save a light-mode [16:9 vector PDF](/guides/mermaid-to-pdf/) or [PowerPoint (.pptx)](/guides/mermaid-to-powerpoint/) file directly from the same deck.
