---
slug: mermaid-12-elk-and-frontmatter
title: "Mermaid 12, ELK Layout & Frontmatter — Mermaid Slides"
h1: "Configure Mermaid 12, ELK layout, themes, and YAML frontmatter"
description: "Control diagram layout, look, and theme per slide in Mermaid Slides using Mermaid 12 YAML frontmatter, native OS light/dark adaptation, and strict security mode."
category: "Rendering"
order: 5
preset: "frontmatter"
summary: "Mermaid Slides bundles Mermaid 12 with lazy-loaded ELK layout and native OS light/dark themes. Override any slide's layout, look, or palette using standard per-diagram YAML frontmatter."
extension: "lightweight-markdown-preview"
related:
  - markdown-to-slides
  - mermaid-to-pdf
---

## How Mermaid 12 themes and frontmatter resolve

Mermaid Slides initializes Mermaid 12 with its current default palette (`redux-color` with `look: neo` in light mode, and `redux-dark-color` in dark mode) and loads the ELK layout engine lazily when a diagram requests it. Calling `mermaid.initialize()` behind a serialized render queue keeps per-diagram YAML frontmatter at higher precedence so author overrides always win.

**Diagram: Per-diagram YAML frontmatter overrides the app theme defaults for that slide**

```mermaid
---
title: "Diagram configuration precedence"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    OS["OS color scheme<br/>━━━<br/>Light or dark"] -->|"sets baseline"| Init["Mermaid 12 init<br/>━━━<br/>Serialized queue"]
    Frontmatter["YAML frontmatter<br/>━━━<br/>Per-diagram config"] -->|"takes precedence"| Init
    Init -->|"strict SVG"| Slide["Rendered slide<br/>━━━<br/>Light on export"]
    class OS,Frontmatter c1
    class Init c2
    class Slide c3
```

## Example: override layout, look, and theme per diagram

Add a YAML frontmatter block inside any fenced `mermaid` diagram to override the default layout or visual style for that slide alone.

````markdown
# Classic dagre diagram override

```mermaid
---
title: "Order pipeline"
config:
  layout: dagre
  look: classic
  theme: forest
---
flowchart LR
    Cart["Cart"] -->|"checkout"| Payment["Payment"]
    Payment -->|"confirmed"| Dispatch["Dispatch"]
```
````

## Supported configuration and security invariants

| Setting or behavior | How Mermaid Slides handles it |
| :--- | :--- |
| **Diagram types** | Covers flowcharts, sequence, architecture, C4, ER, class, state, Gantt, mindmap, pie, gitGraph, timeline, journey, quadrant, sankey, xychart, and other Mermaid 12 grammars. |
| **ELK layout** | Bundled as an on-demand chunk so complex flowcharts and architectural diagrams render with ELK without bloating initial load. |
| **OS light and dark mode** | Follows `prefers-color-scheme` automatically with zero browser storage and zero in-app toggle. |
| **PDF and PowerPoint exports** | Always force white slide backgrounds and Mermaid light colors so shared decks stay readable. |
| **Strict security level** | Every diagram renders with `securityLevel: 'strict'`, encoding HTML labels and stripping `javascript:` click targets. |
| **Syntax errors** | A malformed diagram renders an isolated error card for that slide so all remaining slides in your file still work. |

## Authoring tips for clean slides

- **Use YAML frontmatter over deprecated directives:**
  - Prefer `--- config: ... ---` YAML frontmatter blocks over legacy `%%{init: ...}%%` directives.
  - Quote titles containing colons or punctuation (`title: "API: v2 flow"`) so YAML parsing succeeds cleanly.
- **Avoid hard-coded text colors in custom `classDef` rules:**
  - Set semi-transparent `fill` and `stroke` values and omit `color:` so node text keeps contrast in both OS light and dark modes.
- **Browser requirements:**
  - Mermaid 12 targets ES2024 and requires a current Chrome, Edge, Firefox, or Safari 17.4 or later.
