/**
 * Allowlisted starter decks linked from workflow guides via `/#preset=<id>` (with `?preset=<id>`
 * fallback for existing links).
 *
 * Resolving query parameters only against static bundled strings keeps untrusted Markdown out of
 * URLs (ADR-060). Guide readers still open a workflow-specific starter deck in one click without
 * redundant Mermaid `title:` frontmatter stacking beneath the slide heading.
 */

export type GuidePresetId = 'export' | 'presentation' | 'docs' | 'images' | 'frontmatter';

export const GUIDE_PRESETS: Record<GuidePresetId, string> = {
  export: `# Export one presentation to PDF or PowerPoint

\`\`\`mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Deck["Markdown slides<br/>━━━<br/>Loaded in browser"] -->|"export menu"| Engine["Export engine<br/>━━━<br/>Light palette"]
    Engine -->|"print dialog"| Pdf["Clean PDF<br/>━━━<br/>Sharp at any zoom"]
    Engine -->|"direct download"| Pptx["PowerPoint (.pptx)<br/>━━━<br/>Editable titles"]
    class Deck c1
    class Engine c2
    class Pdf,Pptx c3
\`\`\`

## Export waits until every slide finishes rendering

\`\`\`mermaid
sequenceDiagram
    participant Presenter
    participant Menu as Export menu
    participant Deck as Light slide deck
    participant Output as PDF or PPTX
    Presenter->>Menu: Choose PDF or PowerPoint
    Menu->>Deck: Render slides in light mode
    Deck->>Deck: Wait for diagrams and images
    Deck->>Menu: Signal all slides ready
    Menu->>Output: Open print dialog or save .pptx
    Output->>Presenter: Deliver presentation file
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

  docs: `# Diagrams become slides and notes stay in the document

\`\`\`mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Doc["Markdown file"] -->|"scanned in order"| Parser["Slide parser"]
    Parser -->|"Mermaid block"| Diagram["Diagram slide"]
    Parser -->|"heading above"| Title["Slide title"]
    class Doc c1
    class Parser c2
    class Diagram,Title c3
\`\`\`

Paragraphs, bullet lists, and quoted code examples stay in your document and out of the presentation.

## Service request lifecycle

\`\`\`mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Service
    Client->>Gateway: Send request
    Gateway->>Service: Forward authenticated call
    Service-->>Gateway: Return JSON payload
    Gateway-->>Client: Return HTTP 200
\`\`\``,

  images: `# Combine Mermaid diagrams and images in one presentation

\`\`\`mermaid
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Markdown["Markdown document"] -->|"parsed in order"| Deck["Ordered presentation"]
    Deck -->|"slide 1"| Diagram["Mermaid diagram"]
    Deck -->|"slide 2"| Photo["Markdown image"]
    class Markdown c1
    class Deck c2
    class Diagram,Photo c3
\`\`\`

## NASA Virtual Environment workstation (1992)

Photo: Virtual Environment workstation, NASA Ames Research Center / Wade Sisler (ARC-1992-AC89-0437-6, 1992).

![NASA Ames Virtual Environment workstation with VR headset and wired gloves (1992, NASA / Wade Sisler)](examples/assets/nasa-vr-workstation.jpg)`,

  frontmatter: `# Default Mermaid 12 layout with ELK

\`\`\`mermaid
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
 * Resolves a bundled Markdown deck when the URL hash (`#preset=<id>`) or query string
 * (`?preset=<id>`) names an allowlisted preset. Guide links emit fragments so search crawlers do
 * not discover separate parameter URLs, while query fallback preserves existing shared links.
 *
 * @param locationLike - URL location slice (for example, `window.location`).
 * @returns Bundled Markdown string for known presets, or `null` for missing or unknown keys.
 */
export const resolvePresetFromLocation = (locationLike: {
  hash?: string;
  search?: string;
}): string | null => {
  const rawHash = locationLike.hash?.startsWith('#')
    ? locationLike.hash.slice(1)
    : (locationLike.hash ?? '');
  const hashPreset = new URLSearchParams(rawHash).get('preset');
  const candidate = hashPreset ?? new URLSearchParams(locationLike.search ?? '').get('preset');
  if (!candidate || !isGuidePresetId(candidate)) {
    return null;
  }
  return GUIDE_PRESETS[candidate];
};
