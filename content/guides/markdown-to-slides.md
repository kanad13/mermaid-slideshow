---
slug: markdown-to-slides
title: "Markdown with Mermaid to Slideshow — Mermaid Slides"
h1: "Turn Markdown documentation into a Mermaid slideshow"
description: "Present Mermaid diagrams straight from existing Markdown documentation without creating a separate deck. Learn fence parsing, heading titles, grid view, and keyboard shortcuts."
category: "Authoring"
order: 3
preset: "docs"
summary: "Keep architecture prose and Mermaid diagrams in one Markdown file. Mermaid Slides extracts every fenced Mermaid block and image into full-screen slides, assigns titles from headings, and leaves surrounding prose untouched."
extension: "markdown-presentation-tool"
related:
  - markdown-images-to-slides
  - mermaid-12-elk-and-frontmatter
---

## One Markdown file for docs and presentations

Engineering teams write design documents, ADRs, and runbooks in Markdown alongside Mermaid diagrams. Maintaining a second slide deck duplicates those diagrams and causes drift. Mermaid Slides reads your existing `.md` file directly, extracts every diagram and image in document order, and skips surrounding paragraphs.

**Diagram: The parser extracts slides from a Markdown file in document order**

```mermaid
---
title: "Markdown slide extraction"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Doc["Markdown doc<br/>━━━<br/>Prose & diagrams"] -->|"line scan"| Parser["Slide parser<br/>━━━<br/>Skips prose"]
    Parser -->|"fenced mermaid"| Diagram["Diagram slides<br/>━━━<br/>Document order"]
    Parser -->|"markdown images"| Image["Image slides<br/>━━━<br/>Document order"]
    class Doc c1
    class Parser c2
    class Diagram,Image c3
```

## Parsing rules

| Markdown construct | Slide behavior |
| :--- | :--- |
| **Fenced Mermaid block** | Three or more backticks (`` ```mermaid ``) or tildes (`~~~mermaid`) become one diagram slide. |
| **Markdown image** | Each `![alt](url)` becomes one image slide in document order. |
| **Preceding heading** | The nearest heading (`#` through `######`) before a diagram or image titles that single slide. |
| **Prose paragraphs and lists** | Skipped during extraction so notes stay in your document and off the screen. |
| **Quoted code examples** | Headings, images, and Mermaid blocks nested inside an outer code fence stay literal text and do not create slides. |
| **Windows line endings** | Files saved with CRLF (`\r\n`) parse identically to LF (`\n`) files. |

## Example documentation file

````markdown
# Payment architecture

This paragraph explains the retry policy for readers of the repository. It stays out of the slideshow.

```mermaid
---
title: "Payment capture flow"
---
sequenceDiagram
    participant Checkout
    participant Gateway
    participant Bank
    Checkout->>Gateway: Authorize charge
    Gateway->>Bank: Verify funds
    Bank-->>Gateway: Approve token
    Gateway-->>Checkout: Confirm payment
```

## Settlement states

```mermaid
---
title: "Settlement lifecycle"
---
stateDiagram-v2
    [*] --> Pending
    Pending --> Settled: batch cleared
    Pending --> Reversed: void requested
    Settled --> [*]
    Reversed --> [*]
```
````

## Full-screen viewer controls

- **Keyboard navigation:**
  - Press `→` or `↓` for the next slide and `←` or `↑` for the previous slide.
  - Press `Home` for the first slide, `End` for the last slide, and `ESC` to return to the editor with your Markdown intact.
- **Thumbnail grid overview:**
  - Select **Grid** in the viewer header to inspect every rendered slide at once and spot syntax errors quickly.
  - Click any thumbnail card (or activate it with the keyboard) to jump directly to that slide.
- **Presentation display controls:**
  - Open **Settings** to toggle **Show Titles** on or off across the viewer and exports.
  - Enable **Auto-hide Header** to reclaim the full viewport height during live talks.
- **Want to present inside VS Code:**
  - Use **Mermaid Slideshow** for diagram-only slides or **Markdown Presentation Tool** for mixed text-and-diagram decks right beside your editor.
