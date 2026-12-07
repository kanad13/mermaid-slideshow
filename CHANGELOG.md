# Changelog

This file lists user-visible changes for each release. Release notes on GitHub add the commit list.

## [Unreleased]

### Added

- Export the deck as a PDF through the browser print dialog, with one 16:9 page per slide.
- Export the deck as a PowerPoint (`.pptx`) file with editable titles and one picture per slide.
- Grid cards are buttons, so the keyboard can open a slide from the grid.

### Fixed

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

### Security

- Mermaid is updated within version 11 to fix advisories for HTML and CSS injection through diagram
  source, prototype pollution, and denial of service; DOMPurify and `uuid` are updated as well.

### Changed

- Node.js 22.12 or later is required to build the project.
