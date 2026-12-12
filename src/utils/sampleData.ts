/**
 * The deck behind "Load Sample". It shows each supported slide kind and explains how the app works,
 * so a first-time user learns the product from the sample itself. Every diagram follows the
 * repository's diagram style (one insight per slide title, labeled edges, shared color classes),
 * and the image is bundled so loading the sample makes no request outside the app's origin.
 */
export const sampleMarkdown: string = `# Each Mermaid block and each image becomes one slide

\`\`\`mermaid
---
title: "From Markdown to slides"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Markdown["Markdown file"] -->|"parsed locally"| Parser["Slide parser"]
    Parser -->|"each Mermaid block"| Diagram["Diagram slide"]
    Parser -->|"each image"| Image["Image slide"]
    Parser -->|"nearest heading"| Title["Slide title"]
    class Markdown c1
    class Parser c2
    class Diagram,Image,Title c3
\`\`\`

## Export one deck to vector PDF or PowerPoint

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
\`\`\`

## Your Markdown stays inside your browser

\`\`\`mermaid
---
title: "Where your content goes"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c5 fill:#DC262624,stroke:#EF4444,stroke-width:2px;
    subgraph Browser ["Your browser"]
        direction LR
        Text["Markdown text"] -->|"rendered by"| Renderer["Mermaid renderer"]
        Renderer -->|"shown in"| Viewer["Slide viewer"]
        Renderer -->|"saved as"| Export["PDF or PowerPoint file"]
    end
    Host["Remote image host"] -->|"sends only remote images"| Viewer
    class Text,Viewer c1
    class Renderer c2
    class Export c3
    class Host c5
    style Browser fill:#64748B12,stroke:#64748B,stroke-width:1px,stroke-dasharray:4 4
\`\`\`

## Every slide ends as ready or an isolated error card

\`\`\`mermaid
---
title: "Slide states"
---
stateDiagram-v2
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    classDef c5 fill:#DC262624,stroke:#EF4444,stroke-width:2px;
    [*] --> Loading
    Loading --> Ready: diagram rendered or image loaded
    Loading --> Failed: syntax error or missing image
    Ready --> [*]
    Failed --> [*]
    class Loading c2
    class Ready c3
    class Failed c5
\`\`\`

## Each slide holds one diagram or one image

\`\`\`mermaid
---
title: "Deck structure"
---
erDiagram
    DECK ||--|{ SLIDE : contains
    SLIDE ||--o| DIAGRAM : shows
    SLIDE ||--o| IMAGE : shows
    DECK {
        string markdown
    }
    SLIDE {
        string id
        string title
    }
    DIAGRAM {
        string code
        string type
    }
    IMAGE {
        string src
        string alt
    }
\`\`\`

## Architecture diagrams evolve alongside code

\`\`\`mermaid
---
title: "Docs as code"
config:
  gitGraph:
    mainBranchName: main
---
gitGraph
    commit id: "init docs"
    branch docs
    checkout docs
    commit id: "add diagram"
    commit id: "review PR"
    checkout main
    merge docs id: "ship deck" tag: "release"
\`\`\`

## One static build feeds all three channels

\`\`\`mermaid
---
title: "Distribution channels"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    Source["Static app build<br/>━━━<br/>Single bundle"] -->|"web build"| Web["Web app<br/>━━━<br/>GitHub Pages"]
    Source -->|"offline build"| Offline["Offline package<br/>━━━<br/>Release zip"]
    Offline -->|"packaged in"| Docker["Docker image<br/>━━━<br/>GitHub Packages"]
    class Source c2
    class Web,Offline,Docker c1
\`\`\`

## Images are slides too

![Flowering plant growing in sand](examples/assets/673×1024-pixels.jpg)`;
