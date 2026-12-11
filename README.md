# Mermaid Slides

Turn Mermaid diagrams and images in any Markdown file into full-screen slides, 16:9 vector PDFs, and editable PowerPoint (`.pptx`) decks in your browser.

[Live app](https://mermaid-slides.com/) · [Offline releases](https://github.com/kanad13/mermaid-slideshow/releases/latest) · [Docker image (GHCR)](https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow) · [Report an issue](https://github.com/kanad13/mermaid-slideshow/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/previews/viewer-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="public/previews/viewer-light.png" />
  <img
    alt="Mermaid Slides full-screen viewer with progress bar and Export PDF / PPTX controls"
    src="public/previews/viewer-light.png"
  />
</picture>

## What it does

Mermaid Slides reads your existing Markdown files and renders every diagram and image as a slide without uploading files to a server.

- **Markdown to slides:**
  - Load a `.md` file, drop it on the workspace, paste text, or open the built-in sample deck.
  - Each fenced `mermaid` block and each Markdown image becomes one slide.
  - The nearest preceding heading becomes the slide title, while prose stays out of the slides.
- **Presentation viewer:**
  - Present full-screen in desktop browsers with keyboard navigation (`←`, `→`, `Home`, `End`, `ESC`).
  - Switch to the thumbnail grid to inspect all slides and jump directly to any slide.
  - Toggle slide titles or auto-hide the header bar while presenting.
- **Rendering and themes:**
  - Render diagrams with Mermaid 12 and ELK layout, while honoring per-diagram YAML frontmatter settings.
  - Match your operating system light or dark color scheme automatically without browser storage.
  - Isolate malformed diagrams and broken images on their own error card so the remaining slides still render.
- **Exports:**
  - Export numbered 16:9 vector PDFs through the browser print dialog.
  - Export `.pptx` files in the browser with editable slide titles and high-DPI diagram images.

<details>
<summary>Preview: Thumbnail grid overview</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/previews/grid-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="public/previews/grid-light.png" />
  <img
    alt="Mermaid Slides thumbnail grid overview showing nine rendered diagram and image slides"
    src="public/previews/grid-light.png"
  />
</picture>

</details>

## Run Mermaid Slides

Use a current Chrome, Edge, Firefox, or Safari. The bundled Mermaid 12 engine targets ES2024 and Safari 17.4 or later. The viewer targets desktop screens and does not support narrow mobile layouts.

### Web app

- **Browser access:**
  - Open [mermaid-slides.com](https://mermaid-slides.com/).
  - Click **Try Live Demo** to open the sample deck, or load your own Markdown file.

### Offline package

Download the latest release zip from [GitHub Releases](https://github.com/kanad13/mermaid-slideshow/releases/latest), extract it, and run one of the bundled launchers.

```bash
./start-server.sh
python3 start-server.py
node start-server.js
```

- **Platform and loopback behavior:**
  - Run `start-server.bat` on Windows.
  - Every launcher listens on `127.0.0.1` by default so only your computer can open the app.
  - Read the [offline package README](public/offline-template/README.md) for launcher flags and security notes.

### Docker

Pull and run the non-root container from GitHub Packages:

```bash
docker run --rm -p 127.0.0.1:3000:3000 ghcr.io/kanad13/mermaid-slideshow:latest
```

- **Local port binding:**
  - Open `http://127.0.0.1:3000` after the container starts.
  - Keep the `127.0.0.1:` prefix so Docker publishes the port only to your local machine.

## Markdown format

Place Mermaid code blocks and Markdown images in any `.md` file. The parser extracts them in document order.

````markdown
# Request flow

```mermaid
---
title: "Request flow"
---
sequenceDiagram
    participant Browser
    participant Server
    Browser->>Server: Request the page
    Server-->>Browser: Return the page
```

## Architecture image

![Architecture](examples/assets/320×213-pixels.jpg)
````

- **Parsing rules:**
  - Open Mermaid fences with three or more backticks (`` ``` ``) or tildes (`~~~`).
  - Quote headings, images, or Mermaid blocks inside another code fence to keep them as literal text.
  - Place a heading above a diagram or image to title only that next slide.
  - Set `config` values in per-diagram YAML frontmatter to override the default layout, look, or theme.

## Export

Open **Export PDF / PPTX** in the viewer header. Both export formats always use white slide backgrounds and Mermaid light colors, even when your operating system uses dark mode.

| Format | What you get | How it works |
| --- | --- | --- |
| PDF | One 16:9 landscape page per slide; diagrams stay vector graphics, and in Chrome and Edge their text stays selectable | The browser print dialog opens; choose **Save as PDF** |
| PowerPoint | A `.pptx` file with an editable title and one high-DPI picture per slide | The file is built in the page and downloaded |

- **PDF print settings:**
  - Clear **Headers and footers** under **More settings** in the print dialog so only the slide's own page number appears.
  - Keep **Margins** at **Default** so each slide fills its 16:9 page.
  - Use Chrome, Edge, or Firefox for exact 16:9 PDF pages because Safari ignores `@page { size }` and prints onto the paper selected in its dialog.
- **Shared export behavior:**
  - Toggle **Show Titles** in viewer settings to include or hide titles in both PDF and PowerPoint exports.
  - Failed diagrams or broken images export as error cards so the rest of the deck still completes.
  - PowerPoint export embeds a remote image only when the image host allows cross-origin requests.

## Privacy and network behavior

Mermaid Slides runs without accounts, analytics, telemetry, cookies, browser storage, or an application backend.

**Diagram: Your Markdown never leaves your browser**

```mermaid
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
    class Text,Viewer c1
    class Renderer c2
    class Export c3
    class Host c5
    style Browser fill:#64748B12,stroke:#64748B,stroke-width:1px,stroke-dasharray:4 4
```

- **Stays on your device:**
  - Your browser parses Markdown and renders Mermaid diagrams locally.
  - Your browser builds and saves PDF and PowerPoint exports without uploading files.
  - The app writes nothing to `localStorage`, `sessionStorage`, or cookies.
- **Leaves your device:**
  - Opening the hosted web app sends a standard page request to Cloudflare (CDN) and GitHub Pages (static host), which receive your IP address.
  - Each remote image URL in your Markdown causes your browser to request that image from its host during viewing and again during PowerPoint export.
- **Zero external requests:**
  - Run the offline zip package or the Docker image and reference only local or bundled images.

## Related VS Code extensions

These extensions live in separate repositories and bring similar workflows into VS Code.

- **Editor extensions:**
  - [Mermaid Slideshow](https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow) presents Mermaid diagrams from Markdown files in VS Code.
  - [Markdown Presentation Tool](https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool) turns Markdown documents into slides inside VS Code.

## Documentation and development

Read [Contributing and code standards](docs/CONTRIBUTING.md) for local setup, architecture, and development rules.

- **Repository guides:**
  - [Contributing and code standards](docs/CONTRIBUTING.md)
  - [Testing strategy](docs/TESTING.md)
  - [Build and deployment](docs/DEPLOYMENT.md)
  - [Work plan](docs/WORKPLAN.md)
  - [Context and decisions](docs/DECISIONS.md)
  - [Changelog](CHANGELOG.md)
  - [Agent operating guide](AGENTS.md)

## Project and license

Mermaid Slides is an independent community project built with [Mermaid](https://github.com/mermaid-js/mermaid), React, TypeScript, Vite, and Tailwind CSS. It is not an official Mermaid project.

- **Maintainer and license:**
  - Maintainer: [Kunal Pathak](https://www.kunal-pathak.com)
  - License: [MIT License](LICENSE)
