/**
 * Built-in 6-slide sample deck loaded by "Try Live Demo" and "Load Sample Markdown".
 *
 * Leads with user-facing benefits rather than internal architecture, places the bundled portrait
 * image early so visitors see mixed diagram/image slides right away, and fits a clean 2x3 grid
 * preview while demonstrating Mermaid 12 features (ELK layout, YAML frontmatter, and five distinct
 * diagram types) with zero external network requests.
 */
export const sampleMarkdown: string = `# One Markdown file becomes slides, PDF, and PowerPoint

\`\`\`mermaid
---
config:
  layout: elk
---
flowchart LR
    classDef input fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef core fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef output fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Markdown["Your Markdown<br/>Mermaid blocks & images"] --> App["Mermaid Slides<br/>Browser-local"]
    App --> Slides["Full-screen slides<br/>Keyboard & grid"]
    App --> Pdf["16:9 Vector PDF<br/>Selectable text"]
    App --> Pptx["PowerPoint .pptx<br/>Editable titles"]
    class Markdown input
    class App core
    class Slides,Pdf,Pptx output
\`\`\`

## Edit diagrams once and share anywhere

\`\`\`mermaid
sequenceDiagram
    participant Author
    participant Repo as Markdown in Git
    participant App as Mermaid Slides
    participant Team as Audience
    Author->>Repo: Update Mermaid block in .md
    Repo->>App: Load locally in browser
    App->>Team: Present full-screen slides
    App->>Team: Export 16:9 vector PDF or .pptx
\`\`\`

## Mix Markdown images alongside diagrams

![Flowering plant growing in sand](examples/assets/sample-portrait.jpg)

## Built for technical presentations

\`\`\`mermaid
mindmap
  root((Mermaid Slides))
    Present
      Full-screen viewer
      Thumbnail grid
      OS light and dark
    Export
      16:9 vector PDF
      Editable .pptx
      Always-light slides
    Author
      Mermaid 12 + ELK
      YAML frontmatter
      Markdown images
    Privacy
      No uploads or storage
      Offline zip on 127.0.0.1
      Non-root Docker
\`\`\`

## Diagrams evolve in Git alongside your code

\`\`\`mermaid
---
config:
  gitGraph:
    mainBranchName: main
---
gitGraph
    commit id: "draft RFC"
    branch feature
    checkout feature
    commit id: "update diagram"
    commit id: "PR review"
    checkout main
    merge feature id: "ship deck" tag: "v1.0"
\`\`\`

## Keep sensitive docs local across every channel

\`\`\`mermaid
---
config:
  look: handDrawn
---
flowchart LR
    classDef channel fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef local fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    subgraph Device ["Your device (zero uploads)"]
        direction LR
        Web["Hosted web app"] --> Browser["Local rendering & export"]
        Offline["Offline zip (127.0.0.1)"] --> Browser
        Docker["Docker container (127.0.0.1)"] --> Browser
    end
    class Web,Offline,Docker channel
    class Browser local
    style Device fill:#64748B12,stroke:#64748B,stroke-width:1px,stroke-dasharray:4 4
\`\`\``;
