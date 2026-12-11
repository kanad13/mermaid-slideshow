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
    Markdown["Markdown file"] -->|"parsed in the browser"| Parser["Slide parser"]
    Parser -->|"each Mermaid block"| Diagram["Diagram slide"]
    Parser -->|"each image"| Image["Image slide"]
    Parser -->|"nearest heading"| Title["Slide title"]
    class Markdown c1
    class Parser c2
    class Diagram,Image,Title c3
\`\`\`

## Your Markdown never leaves your browser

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
    Host["Remote image host"] -->|"sends only the image"| Viewer
    class Text c1
    class Renderer c2
    class Viewer c1
    class Export c3
    class Host c5
    style Browser fill:#64748B12,stroke:#64748B,stroke-width:1px,stroke-dasharray:4 4
\`\`\`

## PDF export waits until every slide settles

\`\`\`mermaid
---
title: "PDF export sequence"
---
sequenceDiagram
    participant Presenter
    participant Menu as Export menu
    participant Deck as Print deck
    participant Dialog as Browser print dialog
    Presenter->>Menu: Choose PDF
    Menu->>Deck: Mount every slide off screen
    Deck->>Deck: Render diagrams and load images
    Deck->>Menu: Report that every slide settled
    Menu->>Dialog: Open the print dialog
    Dialog->>Presenter: Save as PDF
\`\`\`

## Every slide ends as ready or as an error card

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
    Loading --> Failed: parse error or missing image
    Ready --> [*]
    Failed --> [*]
    class Loading c2
    class Ready c3
    class Failed c5
\`\`\`

## A deck holds slides that each show one diagram or one image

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

## A version tag on master publishes every channel

\`\`\`mermaid
---
title: "Release branching"
config:
  gitGraph:
    mainBranchName: master
---
gitGraph
    commit id: "v1.6.0 release"
    branch development
    checkout development
    commit id: "add export"
    commit id: "add browser tests"
    checkout master
    merge development id: "v1.7.0 release" tag: "v1.7.0"
\`\`\`

## Diagrams make up most of this sample deck

\`\`\`mermaid
---
title: "Slides in this sample deck"
---
pie
    "Diagram slides" : 8
    "Image slides" : 1
\`\`\`

## One build feeds all three distribution channels

\`\`\`mermaid
---
title: "Distribution channels"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    Source["App source"] -->|"npm run build"| Web["Web app<br/>━━━<br/>GitHub Pages"]
    Source -->|"npm run build:offline"| Offline["Offline package<br/>━━━<br/>Release zip"]
    Offline -->|"copied into"| Docker["Docker image<br/>━━━<br/>Docker Hub & GHCR"]
    class Source c2
    class Web,Offline,Docker c1
\`\`\`

## Images are slides too

![Flowering plant growing in sand](examples/assets/673×1024-pixels.jpg)`;
