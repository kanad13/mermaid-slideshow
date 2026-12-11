# Mermaid Slides

Mermaid Slides turns Mermaid diagrams and Markdown images into a browser-based slide deck. Load a
Markdown file, paste Markdown, or open the sample; the app extracts slides and presents them with
keyboard navigation, a grid view, titles, viewer settings, and native OS light/dark theme support.
Export the deck as a light PDF or PowerPoint file without leaving the browser.

[Live app](https://mermaid-slides.com/) ·
[Offline releases](https://github.com/kanad13/mermaid-slideshow/releases/latest) ·
[Docker image](https://hub.docker.com/r/kunalpathak13/mermaid-slides) ·
[Report an issue](https://github.com/kanad13/mermaid-slideshow/issues)

![Mermaid Slides demo](docs/assets/mermai-slides-demo.gif)

## Use Mermaid Slides

Use a current Chrome, Edge, Firefox, or Safari. The diagram engine, Mermaid 12, targets ES2024 and
Safari 17.4 or later.

### Web

Open [mermaid-slides.com](https://mermaid-slides.com/).

### Offline package

Download the latest offline zip from
[GitHub Releases](https://github.com/kanad13/mermaid-slideshow/releases/latest), extract it, and run one
of the bundled launchers:

```bash
./start-server.sh
python3 start-server.py
node start-server.js
```

Windows users can run `start-server.bat`. The extracted package contains its own README with runtime
and security details.

### Docker

Pull the image from Docker Hub or from GitHub Packages; both hold the same image.

```bash
docker run --rm -p 127.0.0.1:3000:3000 kunalpathak13/mermaid-slides:latest
docker run --rm -p 127.0.0.1:3000:3000 ghcr.io/kanad13/mermaid-slideshow:latest
```

Then open `http://127.0.0.1:3000`. The `127.0.0.1:` prefix publishes the port to this computer
only.

## Markdown format

A Mermaid fenced block becomes a diagram slide. A Markdown image becomes an image slide. The nearest
preceding heading becomes the slide title.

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

- A Mermaid block may open with three or more backticks or tildes.
- Headings, images, and Mermaid blocks quoted inside other code blocks stay source text.
- A heading titles only the next slide.

The renderer supports diagram types provided by the bundled Mermaid version. The viewer is designed
for desktop use; narrow mobile controls are not currently a supported layout.

## Export

Open **Export PDF / PPTX** in the viewer header. Both exports always use light slides and Mermaid's
light theme, even when your operating system is in dark mode.

| Format     | What you get                                                                                                         | How it works                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| PDF        | One 16:9 landscape page per slide; diagrams stay vector graphics, and in Chrome and Edge their text stays selectable | The browser print dialog opens; choose **Save as PDF** |
| PowerPoint | A `.pptx` file with an editable title and one picture per slide                                                      | The file is built in the page and downloaded           |

Each PDF page shows its own page number. To leave out the browser's page title, date, and address,
clear **Headers and footers** under **More settings** in the print dialog, and keep **Margins** at
**Default**. Use Chrome, Edge, or Firefox for 16:9 PDF pages. Safari ignores the page size and prints
each slide at the top of the paper chosen in its print dialog.

Both exports follow the **Show Titles** setting. A diagram or image that fails to render becomes a
slide with an error note, so the rest of the deck still exports. A PowerPoint export embeds a remote
image only when its host allows cross-origin access.

## Privacy and network behavior

Mermaid Slides has no account, analytics, telemetry, or application backend. The project runs no
server that receives your content.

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
  - The browser parses your Markdown and renders your diagrams.
  - The browser builds PDF and PowerPoint exports and saves them; no file is uploaded.
  - The app stores no content or settings in browser storage or cookies.
- **Leaves your device:**
  - Opening the web app sends an ordinary page request to its hosting providers (Cloudflare and
    GitHub Pages), which receive your IP address. The offline package and Docker image avoid this.
  - Each remote image URL in your Markdown makes the browser request that image from its host.
  - A PowerPoint export requests each remote image again to embed it.
- **Avoid all outside requests:**
  - Run the offline package or Docker image, and use only local or bundled images.

## Local development

See [Contributing and code standards](docs/CONTRIBUTING.md) for setup, architecture, and development
rules.

## Documentation

- [Contributing and code standards](docs/CONTRIBUTING.md)
- [Testing strategy](docs/TESTING.md)
- [Build and deployment](docs/DEPLOYMENT.md)
- [Work plan](docs/WORKPLAN.md)
- [Context and decisions](docs/DECISIONS.md)
- [Changelog](CHANGELOG.md)
- [Agent operating guide](AGENTS.md)

## Related VS Code extensions

- [Mermaid Slideshow](https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow)
- [Markdown Presentation Tool](https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool)

These extensions are maintained in separate repositories.

## Project and license

Mermaid Slides is an independent community project built with
[Mermaid](https://github.com/mermaid-js/mermaid), React, TypeScript, Vite, and Tailwind CSS. It is not
an official Mermaid project.

Maintainer: [Kunal Pathak](https://www.kunal-pathak.com)

Licensed under the [MIT License](LICENSE).
