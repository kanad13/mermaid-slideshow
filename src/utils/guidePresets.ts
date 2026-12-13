/**
 * Allowlisted starter decks linked from workflow guides via `?preset=<id>`.
 *
 * Resolving query parameters only against static bundled strings keeps untrusted Markdown out of
 * URLs (ADR-060). Guide readers still open a workflow-specific starter deck in one click.
 */

export type GuidePresetId = 'export' | 'presentation' | 'docs' | 'images' | 'frontmatter';

export const GUIDE_PRESETS: Record<GuidePresetId, string> = {
  export: `# Export one deck to vector PDF or PowerPoint

\`\`\`mermaid
---
title: "Browser-local export formats"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Deck["Markdown slides<br/>━━━<br/>In-memory deck"] -->|"export menu"| Engine["Export engine<br/>━━━<br/>Light palette"]
    Engine -->|"print dialog"| Pdf["16:9 Vector PDF<br/>━━━<br/>Selectable text"]
    Engine -->|"direct download"| Pptx["PowerPoint .pptx<br/>━━━<br/>Editable titles"]
    class Deck c1
    class Engine c2
    class Pdf,Pptx c3
\`\`\`

## Export waits until every slide finishes rendering

\`\`\`mermaid
---
title: "Export readiness sequence"
---
sequenceDiagram
    participant Presenter
    participant Menu as Export menu
    participant Deck as Off-screen deck
    participant Output as PDF or PPTX
    Presenter->>Menu: Choose PDF or PowerPoint
    Menu->>Deck: Render slides in light mode
    Deck->>Deck: Settle diagrams and images
    Deck->>Menu: Signal all slides ready
    Menu->>Output: Open print dialog or save .pptx
    Output->>Presenter: Deliver 16:9 deck
\`\`\``,

  presentation: `# System context: order ingestion

This narrative stays in the repository for async readers and does not clutter the live presentation slide.

\`\`\`mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c4 fill:#D9770624,stroke:#F59E0B,stroke-width:1.5px;
    Client["Web & mobile clients"] -->|"HTTPS POST"| Gateway["API gateway"]
    Gateway -->|"publish event"| Queue["Order queue"]
    Queue -->|"consume batch"| Worker["Fulfillment worker"]
    Worker -->|"write ledger"| DB["Orders database"]
    class Client c1
    class Gateway,Worker c2
    class Queue c4
    class DB c3
\`\`\`

## Checkout request sequence

\`\`\`mermaid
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
\`\`\`

## Order fulfillment lifecycle

\`\`\`mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Validated: schema ok
    Received --> Rejected: invalid payload
    Validated --> Fulfilled: payment & stock reserved
    Validated --> Failed: downstream timeout
    Fulfilled --> [*]
    Rejected --> [*]
    Failed --> [*]
\`\`\``,

  docs: `# Diagrams become slides and prose stays in the document

\`\`\`mermaid
---
title: "Markdown slide extraction"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Doc["Markdown file"] -->|"scanned in order"| Parser["Slide parser"]
    Parser -->|"fenced mermaid"| Diagram["Diagram slide"]
    Parser -->|"nearest heading"| Title["Slide title"]
    class Doc c1
    class Parser c2
    class Diagram,Title c3
\`\`\`

Paragraphs, bullet lists, and code examples quoted inside another fence stay out of the slideshow.

## Service request lifecycle

\`\`\`mermaid
---
title: "API request sequence"
---
sequenceDiagram
    participant Client
    participant Gateway
    participant Service
    Client->>Gateway: Send request
    Gateway->>Service: Forward authenticated call
    Service-->>Gateway: Return JSON payload
    Gateway-->>Client: Return HTTP 200
\`\`\``,

  images: `# Combine Mermaid diagrams and images in one deck

\`\`\`mermaid
---
title: "Mixed slide deck order"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Markdown["Markdown document"] -->|"parsed in order"| Deck["Ordered deck"]
    Deck -->|"slide 1"| Diagram["Mermaid diagram"]
    Deck -->|"slide 2"| Photo["Markdown image"]
    class Markdown c1
    class Deck c2
    class Diagram,Photo c3
\`\`\`

## Bundled portrait image fits the viewport

![Flowering plant growing in sand](examples/assets/sample-portrait.jpg)`,

  frontmatter: `# Default Mermaid 12 layout with ELK

\`\`\`mermaid
---
title: "Mermaid 12 default look"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Input["Diagram source"] -->|"default config"| Neo["Mermaid 12<br/>━━━<br/>ELK & neo look"]
    Neo -->|"rendered SVG"| Slide["Adaptive slide"]
    class Input c1
    class Neo c2
    class Slide c3
\`\`\`

## Override layout and look in YAML frontmatter

\`\`\`mermaid
---
title: "Classic dagre override"
config:
  layout: dagre
  look: classic
  theme: forest
---
flowchart LR
    Frontmatter["YAML frontmatter"] -->|"takes precedence"| Override["Classic dagre<br/>━━━<br/>Forest theme"]
    Override -->|"preserved"| Output["Custom slide"]
\`\`\``,
};

const isGuidePresetId = (value: string): value is GuidePresetId =>
  Object.prototype.hasOwnProperty.call(GUIDE_PRESETS, value);

/**
 * Resolves a bundled Markdown deck when `?preset=<id>` names an allowlisted preset.
 *
 * @param search - URL query string (for example, `window.location.search`).
 * @returns Bundled Markdown string for known presets, or `null` for missing or unknown keys.
 */
export const resolvePresetFromSearch = (search: string): string | null => {
  const params = new URLSearchParams(search);
  const preset = params.get('preset');
  if (!preset || !isGuidePresetId(preset)) {
    return null;
  }
  return GUIDE_PRESETS[preset];
};
