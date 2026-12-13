/**
 * Built-in 6-slide sample presentation loaded by "Try Demo".
 *
 * Leads with plain, user-friendly benefits rather than internal architecture jargon, pairs five
 * Mermaid 12 diagram types (ELK flowchart, sequence, mindmap, gitGraph, and hand-drawn flowchart)
 * with a bundled public-domain NASA Ames VR workstation photo (ARC-1992-AC89-0437-6), and fits a
 * balanced 2x3 grid preview with zero external network requests.
 */
export const sampleMarkdown: string = `# One Markdown file becomes a presentation, PDF, and PowerPoint

\`\`\`mermaid
---
config:
  layout: elk
---
flowchart LR
    classDef input fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef core fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef output fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Markdown["Your Markdown<br/>Diagrams & images"] --> App["Mermaid Slides<br/>Free · No login"]
    App --> Slides["Full-screen slides<br/>Keyboard & grid"]
    App --> Pdf["Clean PDF export<br/>Sharp at any zoom"]
    App --> Pptx["PowerPoint (.pptx)<br/>Editable titles"]
    class Markdown input
    class App core
    class Slides,Pdf,Pptx output
\`\`\`

## Update your doc once and present anywhere

\`\`\`mermaid
sequenceDiagram
    participant Author
    participant Doc as Markdown file
    participant App as Mermaid Slides
    participant Team as Audience
    Author->>Doc: Edit diagram in Markdown
    Doc->>App: Open locally in browser
    App->>Team: Present full-screen slides
    App->>Team: Export PDF or PowerPoint
\`\`\`

## Mix images alongside diagrams

Photo: Virtual Environment workstation, NASA Ames Research Center / Wade Sisler (ARC-1992-AC89-0437-6, 1992).

![NASA Ames Virtual Environment workstation with VR headset and wired gloves (1992, NASA / Wade Sisler)](examples/assets/nasa-vr-workstation.jpg)

## Everything you need to present

\`\`\`mermaid
mindmap
  root((Mermaid Slides))
    Present
      Full-screen viewer
      Slide grid view
      Auto light & dark
    Export
      Clean PDF
      Editable PowerPoint
      Always-light slides
    Author
      All Mermaid diagrams
      Custom themes
      Markdown images
    Privacy
      No login or tracking
      Offline zip download
      Docker container
\`\`\`

## Keep diagrams versioned with your work

\`\`\`mermaid
---
config:
  gitGraph:
    mainBranchName: main
---
gitGraph
    commit id: "draft doc"
    branch feature
    checkout feature
    commit id: "update diagram"
    commit id: "team review"
    checkout main
    merge feature id: "share deck" tag: "v1.0"
\`\`\`

## Run online or privately offline

\`\`\`mermaid
---
config:
  look: handDrawn
---
flowchart LR
    classDef channel fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef local fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    subgraph Device ["Your computer (nothing uploaded)"]
        direction LR
        Web["Web browser"] --> Browser["Local viewer & export"]
        Offline["Offline zip download"] --> Browser
        Docker["Docker container"] --> Browser
    end
    class Web,Offline,Docker channel
    class Browser local
    style Device fill:#64748B12,stroke:#64748B,stroke-width:1px,stroke-dasharray:4 4
\`\`\``;
