# Changelog

This file lists user-visible changes for each release. Release notes on GitHub add the commit list.

## [Unreleased]

## [1.10.8] - 2027-01-02

### Fixed

- Served `THIRD-PARTY-LICENSES.txt` and `.txt` files with `Content-Type: text/plain; charset=utf-8` across Cloudflare Workers (`public/_headers`), the Node and Python offline launchers, and Docker so UTF-8 punctuation renders cleanly in browsers.

## [1.10.7] - 2027-01-02

### Added

- Generated `THIRD-PARTY-LICENSES.txt` at build time from the Rollup bundle graph across web, offline zip, and Docker builds, linked it from the Legal Notice dialog, and included `LICENSE` in the offline package.

## [1.10.6] - 2027-01-02

### Changed

- Removed the "Last updated" date from the Privacy Notice and Legal Notice.
- Updated the copyright years in `LICENSE` to 2025-2027.

## [1.10.5] - 2026-12-31

### Changed

- Switched guide starter-deck handoff links from `/?preset=<id>` query parameters to `/#preset=<id>` URL fragments (keeping `?preset=<id>` as a fallback) so search crawlers treat them as the canonical root URL.
- Checked out full Git history (`fetch-depth: 0`) in the CI `build-and-test` job so deployed `sitemap.xml` entries retain accurate per-page `<lastmod>` dates.

## [1.10.4] - 2026-12-26

### Changed

- Added `includeSubDomains` to the `Strict-Transport-Security` header in `public/_headers` (`max-age=31536000; includeSubDomains`) and added `Content-Signal: search=yes, ai-input=yes, ai-train=yes` to `public/robots.txt` to match the HTTP header policy.

## [1.10.3] - 2026-12-26

### Changed

- Migrated `mermaid-slides.com` hosting from GitHub Pages to Cloudflare Workers Static Assets with `wrangler.jsonc`, edge security and caching headers (`public/_headers`), immutable caching on hashed `/assets/*` bundles, generated `404.html`, and Cloudflare-only privacy/hosting disclosures across the app, guides, `index.html`, `README.md`, and `public/llms.txt`.
- Replaced the `deploy-pages` job in `.github/workflows/deploy.yml` with SHA-pinned `deploy-cloudflare` (`cloudflare/wrangler-action@v4.1.3`), and stripped Cloudflare-only files (`_headers`, `.assetsignore`) from the offline zip and Docker image.

## [1.10.2] - 2026-12-16

### Security

- Added `<meta name="referrer" content="no-referrer" />` to the app shell and static `/guides/` pages, plus `referrerPolicy="no-referrer"` on rendered slide images and PowerPoint export image fetches, so external links and remote Markdown image hosts never receive a `Referer` header across web, offline zip, and Docker channels.

## [1.10.1] - 2026-12-13

### Changed

- Simplified the landing page above the fold: trimmed navbar links to five items (`Features`, `Run offline`, `FAQ`, `Guides`, `GitHub`), removed duplicate hero CTA buttons (`Try Live Demo` and `Read Guides`), unified sample loading into one **Try Demo** button in the workspace toolbar, hid **Clear** when the editor is empty, dropped clunky "Markdown Mermaid" stacking, and consolidated `#why-mermaid-slides`, `#how-it-works`, and `#features` into one six-card **Features** section directly below the preview.
- Rewrote `/guides/mermaid-presentations/` (and regenerated its light/dark workflow diagrams) into a constructive guide for structuring diagram-first presentations without competitor comparison tables or FAQ comparisons, removed irrelevant VS Code extension promos from export and offline guides, cleaned internal implementation jargon from user guides, and removed redundant Mermaid `title:` frontmatter from `?preset=` starter decks.
- Replaced the sample demo photo with the public-domain 1992 NASA Ames Virtual Environment workstation photo (`ARC-1992-AC89-0437-6`, Wade Sisler) and regenerated all preview and Open Graph images.
- Renamed the Settings popover repository action to **GitHub Repository** with an external-link icon.

### Fixed

- Stopped the viewer keyboard shortcut pill from reappearing on every slide transition; it now shows once on entering presentation mode and fades out after 3 seconds.

## [1.10.0] - 2026-12-13

### Added

- Added a unified **Why Mermaid Slides** four-pillar summary section on the landing page (and mirrored in static fallback HTML, `README.md`, and `llms.txt`) highlighting MIT open source, local-first privacy, zero-setup Markdown workflows, and multi-channel deployment (web, offline zip, Docker, and companion VS Code extensions).
- Added the `/guides/mermaid-presentations/` workflow and tool-comparison guide (with light/dark decision diagram and `?preset=presentation` 3-slide starter deck) plus a matching FAQ entry comparing Mermaid Slides against Mermaid Chart Presentations, Marp, Slidev, and Reveal.js.
- Added accurate git-derived `<lastmod>` timestamps to auto-generated `sitemap.xml` entries.

### Changed

- Updated homepage `<title>`, `<meta name="description">`, hero `<h1>`/subtitle, Open Graph/X cards, `SoftwareApplication.alternateName`, and `/guides/` hub metadata to cover Mermaid presentations alongside PDF and PowerPoint export.
- Refactored the landing page, built-in 6-slide live demo, `/guides/` hub intro, metadata, and regenerated preview/Open Graph images to use plain, benefit-first wording (free and open source, no login, no tracking, PDF/PowerPoint export, flexible offline/Docker/VS Code usage) without internal technical jargon on the homepage, while keeping exact technical specs inside the dedicated guides and repository docs.
- Standardized deck-level labels on **presentation** and frame-level labels on **slide**, renaming **Start Slideshow** to **Start Presentation**, updating viewer navigation tooltips to refer to slides, renaming the PDF menu option to **Save as PDF (via Print)**, and removing duplicate offline/Docker coverage from the landing feature grid.

### Fixed

- Fixed a stale PDF menu label in the `/guides/mermaid-to-pdf/` guide so step instructions match the viewer export menu exactly.

## [1.9.2] - 2026-12-12

### Added

- Added an understated **Built by Kunal Pathak** author card below the FAQ with links to `kunal-pathak.com`, the technical blog, and the Mermaid Slides project write-up, plus author attribution links in the landing-page footer, Legal Notice dialog, static guide footers, `README.md`, and `llms.txt`.

## [1.9.1] - 2026-12-12

### Changed

- Redesigned the built-in sample deck into a 6-slide benefit-focused narrative demonstrating five Mermaid 12 diagram types (ELK flowchart, sequence, mindmap, gitGraph, and hand-drawn YAML frontmatter flowchart) plus an early bundled portrait image on Slide 3, removing redundant Mermaid `title:` frontmatter and fitting all six slides cleanly in the 2x3 Grid View preview.
- Added `mindmap` diagram-type classification in `mermaidParser.ts` so Grid View badges mindmap slides accurately, and renamed the bundled portrait asset to `examples/assets/sample-portrait.jpg`.
- Updated the landing page hero, toolbar, feature cards, `#run-offline` links, section headings, viewer keyboard shortcut pill (`← → ↑ ↓ · Home / End · ESC Exit`), and static guide footers for consistency, and regenerated light/dark viewer, grid, and Open Graph preview images.

### Fixed

- Opened all landing-page guide links in a new tab (`target="_blank" rel="noopener noreferrer"`) so reading documentation never discards unsaved in-memory Markdown.
- Pointed both `#run-offline` cards (`Offline zip guide` and `Docker guide`) to their on-site `/guides/offline-and-docker/` section anchors instead of sending offline-zip readers off-site to the GitHub README, and added a `Privacy & Legal` link to static guide footers.

## [1.9.0] - 2026-12-12

### Added

- Added a static, zero-JavaScript `/guides/` documentation hub and six workflow guides generated from `content/guides/*.md` across web, offline zip, and Docker builds: PowerPoint (`.pptx` / PPT) export, 16:9 vector PDF export, Markdown-to-slides authoring, mixed Markdown images and diagrams, Mermaid 12 ELK and YAML frontmatter configuration, and offline/Docker self-hosting.
- Added allowlisted `?preset=<id>` starter decks (`export`, `docs`, `images`, `frontmatter`) so guide readers can open workflow examples in the editor in one click without accepting untrusted Markdown from URLs.
- Auto-generated `sitemap.xml` and the workflow guide directory in `llms.txt` during both web and offline builds, and updated the standalone Node offline launcher to serve directory `index.html` files cleanly.

### Changed

- Separated the landing-page **Run offline** section (offline zip package and Docker container, without the redundant web-app card or clipped Docker command) from a dedicated three-card **Companion VS Code extensions** section featuring **Lightweight Markdown Preview**, **Mermaid Slideshow**, and **Markdown Presentation Tool** with VS Code Marketplace and Open VSX links.
- Improved on-page SEO metadata, headings, FAQs, `README.md`, and `llms.txt` to address Mermaid-to-PowerPoint (`.pptx` / PPT), Mermaid-to-PDF, and Google Slides/Keynote compatibility queries. Removed the ignored `meta[name="keywords"]` tag and aligned the static `#root` fallback HTML with the rendered landing page.
- Updated the built-in 9-slide demo deck and architecture diagram to showcase PDF/PowerPoint export, remove stale release version labels, and pass strict `mermaid-architect` checks, with refreshed light and dark preview screenshots.

## [1.8.1] - 2026-12-12

### Fixed

- Fixed the landing-page top navigation bar so it stays pinned while scrolling down the page.
- Constrained portrait image slides inside the full-screen viewer and print layout so tall images fit within the viewport without overflowing.
- Updated the Grid/Single view toggle to switch its icon alongside its label, offset Export and Settings popovers below the viewer progress bar, prevented mid-token line breaks in the Docker command card, allowed two-line titles in Grid View, and made the enabled **Clear Input** button visually distinct.
- Normalized self-reference copy across the landing page, FAQ, and dialogs to refer to "this app" in-page while keeping "Mermaid Slides" on identity anchors, and fixed capitalization and phrasing inconsistencies.
- Removed 870 KB of unused example images and moved `offline-template/` out of `public/` so standalone offline launchers no longer ship in the web build or duplicate inside the offline package.

## [1.8.0] - 2026-12-11

### Changed

- Rebuilt the landing page on a unified layout grid with section navigation, a one-click **Try Live Demo** button, bundled light/dark viewer and grid previews, a three-step workflow, a six-card feature overview, local/Docker/VS Code cards, and an interactive FAQ.
- Upgraded crawler and link-preview metadata with a branded `og-image.png`, `SoftwareApplication` + `FAQPage` JSON-LD `@graph`, expanded pre-hydration fallback HTML, light/dark `theme-color` tags, and a structured `llms.txt`.
- Refactored `README.md` with light/dark app screenshots and removed the legacy 4.8 MB demo GIF.

## [1.7.2] - 2026-12-11

### Changed

- Updated the site icon (`favicon.svg`, `favicon.ico`, and `apple-touch-icon.png`) to the clean
  presentation-easel mark matching the app header, with automatic light/dark adaptation in
  `favicon.svg`.
- Renamed the repository default branch from `master` to `main` across release workflows,
  validators, and documentation.

## [1.7.1] - 2026-12-11

### Fixed

- Pass `--repo "$GITHUB_REPOSITORY"` to `gh release create` in the tag release workflow so GitHub
  Releases succeed without a git checkout in the release job.

## [1.7.0] - 2026-12-11

### Added

- The landing page describes the tool to search engines and AI assistants through structured data,
  a static summary, `robots.txt`, `sitemap.xml`, and `llms.txt`.
- Native OS light/dark theme support adapts the interface and Mermaid 12 diagrams (`redux-dark-color`)
  automatically via `prefers-color-scheme` with zero browser storage or CSP relaxation, while
  keeping PDF and PowerPoint exports light.
- The Docker image now publishes to GitHub Packages (`ghcr.io/kanad13/mermaid-slideshow`) instead of
  Docker Hub, removing external registry credentials from the release workflow.
- Export the deck as a PDF through the browser print dialog, with one numbered 16:9 page per slide.
- Export the deck as a PowerPoint (`.pptx`) file with editable titles and one picture per slide.
- Grid cards are buttons, so the keyboard can open a slide from the grid.
- The sample deck explains how the app works, and its image is bundled, so loading the sample makes
  no request to another site.

### Fixed

- Returning from the viewer to the editor now keeps the loaded or pasted Markdown instead of
  clearing it, and re-selecting the same Markdown file after clearing works again.
- Turning on Auto-hide Header now gives slides the full viewport height instead of leaving a blank
  top strip, pauses hiding while Settings or Export is open, lets clicks on the slide area dismiss
  Settings and Export, and lets Escape close Settings without exiting the slideshow.
- Link previews show a picture of the app; the previous preview image returned 404.
- The offline package and Docker image make every file readable, even when the working copy holds
  owner-only files.
- Headings in files saved with Windows line endings now become slide titles.
- Headings, images, and Mermaid blocks quoted inside other code blocks no longer become slides.
- Mermaid blocks fenced with `~~~` or four backticks are recognized, and diagrams that start with
  `flowchart` are labeled as flowcharts.
- Every image on a line becomes a slide, not only the first.
- The editor no longer re-parses the text continuously, and an unsupported file shows an error.
- Image URLs and alt text from Markdown can no longer inject markup or event handlers.
- Mermaid runs with its strict security level, which removes `javascript:` link targets.
- Large diagrams fit the slide instead of overflowing it, and duplicate diagrams render independently.
- The offline Node launcher no longer serves files outside its folder and ignores query strings.
- The offline Node launcher starts when the package is extracted below a folder that declares ES
  modules.
- The offline Python launcher serves JavaScript with the right type on Windows, handles requests in
  parallel, and answers an encoded null byte with 404 instead of dropping the connection.

### Security

- Production builds inject a `<meta>` Content Security Policy (`script-src 'self'`, `frame-src
  'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`) across the web app,
  offline package, and Docker image so injected inline scripts cannot execute.
- Mermaid 12 replaces Mermaid 11. Together with DOMPurify and `uuid` updates, this fixes advisories
  for HTML and CSS injection through diagram source, prototype pollution in KaTeX, and denial of
  service.
- The offline launchers listen on `127.0.0.1` by default, so other machines on the network cannot
  read the deck. `--host` opts in to wider access, and the documented Docker command publishes the
  port to this computer only.

### Changed

- Redesigned the landing page, Editor, and Viewer for native light and dark themes: the Markdown
  workspace now sits above the fold with live ready-slide counts, PDF and PowerPoint export are
  advertised prominently in both headers (`Export PDF / PPTX` in the viewer header), and offline,
  Docker, and VS Code distribution links sit cleanly below the workspace.
- The Privacy Notice and Legal Notice render as accessible React dialogs that close with Escape,
  disclose Cloudflare and GitHub Pages hosting plus remote image requests accurately, and use
  GitHub Issues for contact; landing-page copy now says "Load" instead of "Upload" and "No
  analytics or tracking".
- The site icon is a blue flowchart mark instead of the mermaid emoji, which each operating system
  drew differently. It ships as SVG, ICO, and an Apple touch icon.
- The Docker image uses Python 3.14, runs as a non-root user, and no longer installs Node.js, which
  cuts it to 87 MB. `docker stop` ends the container at once.
- Diagrams render with Mermaid 12 and its defaults: flowchart, state, class, and ER diagrams use the
  ELK layout and new colors. Add `config: { layout: dagre, look: classic, theme: default }` to a
  diagram's front matter to keep the previous appearance.
- Mermaid 12 targets ES2024 and Safari 17.4 or later, so the app needs a current Chrome, Edge,
  Firefox, or Safari.
- Node.js 26.13 (the first Node 26 LTS release) or later is required to build the project.
