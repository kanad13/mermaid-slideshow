# Context and Architectural Decisions

This document records the project's baseline constraints and enduring, non-obvious architectural choices. Every entry describes the active system in present tense; Git history holds earlier revisions.

## Project Context

- **Runtime:** The application runs entirely in the browser. Web, offline, and Docker channels serve static files with no application backend.
- **Data handling:** Markdown, diagrams, and exports stay on the user's device. The app writes nothing to `localStorage`, `sessionStorage`, or cookies. External requests carrying content-derived data occur only when the browser loads remote image URLs referenced in user Markdown.
- **Input trust:** Markdown, Mermaid source, image URLs, and alt text are untrusted input.
- **Audience:** Desktop-first browser presentation and PDF/PowerPoint export; narrow mobile layouts are out of scope.
- **Releases:** Publishing runs only from a validated `v*` tag on `origin/main`.

**Revisit context when:** a channel adds a backend, the app stores user content, or a feature depends on a third-party service.

---

## ADR-010 - Native OS color scheme without an in-app toggle

### Selected approach

The app follows `prefers-color-scheme` natively across light and dark modes with no manual toggle, no browser storage, and no live mid-session diagram re-rendering.

- `<meta name="color-scheme" content="light dark">` and `:root { color-scheme: light dark; }` paint native surfaces immediately without inline scripts, keeping the strict Content Security Policy intact.
- Tailwind's `dark:*` variant excludes `.print-deck` (`@media (prefers-color-scheme: dark) { &:not(.print-deck, .print-deck *) }`), so on-screen dark mode never leaks into printed PDFs.
- On-screen and thumbnail diagrams check `prefers-color-scheme: dark` at render time. PDF and PowerPoint exports always force light slide backgrounds and Mermaid light colors.

### Rejected approaches

- `In-app System / Light / Dark switcher`: adds UI, state plumbing, and live SVG re-render complexity across mounted slides.
- `Persisting theme choice in localStorage`: breaks the zero-storage invariant and needs a pre-paint inline script incompatible with `script-src 'self'`.
- `Dark-mode PDF and PowerPoint exports`: produces ink-heavy prints and poor contrast on shared decks.

### Revisit when

- Users routinely present in a color scheme different from their OS setting and request an override.

---

## ADR-030 - Current Mermaid major version with serialized initialization

### Selected approach

The app bundles Mermaid 12 and uses its default layout and palette (`redux-color` with `look: neo` in light mode, `redux-dark-color` in dark mode) so slides match Mermaid's own editor and docs. ELK loads lazily as a separate chunk when needed.

`src/utils/mermaidRenderer.ts` serializes `mermaid.initialize()` and `mermaid.render()` behind one Promise queue with `startOnLoad: false` and `securityLevel: 'strict'`. Initializing through `mermaid.initialize()` keeps per-diagram YAML front matter at higher precedence so author theme and layout settings win, while serialization prevents concurrent dark on-screen renders and light exports from racing on Mermaid's global config.

### Rejected approaches

- `Injecting %%{init: {"theme": ...}}%% for dark mode`: deprecated in Mermaid and overrides author YAML front matter.
- `Forcing layout: dagre globally`: makes slides diverge from Mermaid 12 defaults elsewhere.

### Revisit when

- Mermaid introduces stateless per-render configuration, ELK causes measurable lag on common decks, or a new Mermaid major version ships.

---

## ADR-040 - Browser print pipeline for 16:9 vector PDF export

### Selected approach

PDF export mounts an off-screen `.print-deck` portal with one `13.333 × 7.5 in` page per slide, waits until every diagram and image settles (or hits a 15-second bound), and calls `window.print()`. Diagrams stay vector graphics with selectable text in Chrome and Edge, and no PDF library is added.

### Rejected approaches

- `jsPDF + svg2pdf.js`: adds heavy dependencies and breaks Mermaid's `<foreignObject>` HTML labels.
- `Rasterized PDF pages`: loses text selection and inflates file size.
- `Safari-specific paper geometry`: Safari ignores `@page { size }`; the README directs users to Chrome, Edge, or Firefox for exact 16:9 PDFs.

### Revisit when

- Users require one-click PDF downloads without a print dialog or Safari begins honoring `@page { size }`.

---

## ADR-050 - Client-side PowerPoint export with PptxGenJS and PNG pictures

### Selected approach

`src/utils/pptxExport.ts` loads PptxGenJS on demand with dynamic `import()` so the viewer never downloads it unless PowerPoint export runs. Each slide stores its title as native editable text and rasterizes its diagram or image to PNG on a white background (up to 3x natural size, capped at 4096 px per side). Export renders request SVG `<text>` labels (`htmlLabels: false`) so canvas rasterization renders labels reliably. Failed slides embed an error card instead of aborting the deck.

### Rejected approaches

- `Embedded SVG pictures`: unsupported in Google Slides and older PowerPoint versions, and incompatible with Mermaid HTML labels.
- `Editable native PowerPoint shapes`: requires a custom layout translator for every Mermaid diagram type.

### Revisit when

- PptxGenJS stops receiving security fixes or users require editing diagram shapes inside PowerPoint.

---

## ADR-060 - Strict Mermaid and React-only rendering for untrusted Markdown

### Selected approach

Slide titles, image URLs, alt text, error messages, and diagram source enter the DOM only as React text or attributes. Mermaid SVG rendered with `securityLevel: 'strict'` (encoding HTML labels and stripping `javascript:` links) is the only injected markup.

### Rejected approaches

- `String-interpolated innerHTML`: lets quotes in image destinations break out of attributes and execute event handlers.
- `securityLevel: 'loose'`: permits `javascript:` link targets inside diagrams.

### Revisit when

- A feature requires safe Mermaid click callbacks without evaluating untrusted diagram text as code.

---

## ADR-070 - Build-time meta Content Security Policy across all channels

### Selected approach

A build-only Vite plugin in [`config/vite.config.js`](../config/vite.config.js) injects one `<meta http-equiv="Content-Security-Policy">` tag into built `index.html`, enforcing one policy across web, offline, and Docker without breaking Vite dev HMR.

- Scripts stay restricted to `'self'`, and frames, plugins, base overrides, and form posts are disabled (`frame-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`).
- `style-src 'self' 'unsafe-inline'` remains allowed for Mermaid's inline SVG `<style>` tags.
- `img-src 'self' data: blob: https: http:` and `connect-src 'self' blob: data:` permit PowerPoint blob rasterization and user-linked remote images.
- `index.html` and the static guide shell in `scripts/build-guides.mjs` declare `<meta name="referrer" content="no-referrer" />`, and rendered slide images (`src/components/Slide/SlideContent.tsx`) plus PowerPoint image fetches (`src/utils/pptxExport.ts`) set `referrerPolicy = 'no-referrer'` so external links and remote Markdown image hosts never receive a `Referer` header on any channel.
- On the hosted web channel (`mermaid-slides.com`), `public/_headers` adds HTTP-only headers that `<meta>` tags cannot enforce (`frame-ancestors 'none'`, `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Link`, and `Content-Signal`) plus `Cache-Control: public, max-age=31536000, immutable` on content-hashed `/assets/*` bundles. `scripts/prepare-offline-package.cjs` strips `_headers` and `.assetsignore` from `offline-package/`. Cloudflare `email_obfuscation` and `rocket_loader` stay `off` so no edge script violates `script-src 'self'` or `'none'`. See [Static Assets Headers](https://developers.cloudflare.com/workers/static-assets/headers/).

### Rejected approaches

- `Per-channel CSP drift`: keeps the core CSP in build-time `<meta>` tags across all channels so web, offline, and Docker share one baseline policy.
- `Hard-coding the meta tag in source index.html`: breaks Vite dev HMR inline scripts.

### Revisit when

- A channel requires directives unsupported in `<meta>` tags (such as `frame-ancestors`), or Mermaid removes inline SVG styles.

---

## ADR-080 - Honest legal and privacy disclosures for Germany/EU hosting

### Selected approach

The maintainer lives in Germany and the hosted web app is public, so the app renders concise Privacy Notice and Legal Notice dialogs in React (`LegalDialogs.tsx`) that match what the code and hosting enforce and carry no revision date:

- **Legal notice:** Names the maintainer, states the free non-commercial MIT open-source purpose, links to build-generated `THIRD-PARTY-LICENSES.txt` (emitted from the Rollup bundle graph by `scripts/third-party-licenses.mjs` for web, offline, and Docker channels, alongside `LICENSE` in `offline-package/`), and provides GitHub Issues as the public contact channel. By explicit maintainer decision, no private home postal address or personal email is published; § 5 DDG (commercial services) does not apply while the site has no revenue, ads, donations, or affiliate links, and the maintainer accepts the low administrative risk under § 18(1) MStV rather than exposing a home address.
- **Privacy notice:** States that the app holds no user data and uses no backend, accounts, analytics, cookies, or browser storage; discloses that Cloudflare, Inc. (hosting and CDN) receives visitor IP addresses on `mermaid-slides.com`; and notes that remote image URLs in Markdown are fetched directly by the user's browser.
- **Public copy boundary:** Claim "nothing is uploaded" and "no analytics or tracking", never unqualified "no data collection" or "never leaves your browser" without qualifying "your Markdown".

### Rejected approaches

- `Publishing a home address or personal email`: disproportionate personal-privacy exposure for a non-commercial open-source tool.
- `Omitting the privacy notice`: inaccurate for the hosted web channel because Cloudflare logs visitor IP addresses.

### Revisit when

- The site adds revenue, donations, analytics, accounts, or a backend; the maintainer adopts a c/o address or moves outside Germany; or hosting providers change.

---

## ADR-090 - Loopback-only default for offline launchers and non-root Docker

### Selected approach

The offline Node and Python launchers bind to `127.0.0.1` by default unless `--host` overrides it, preventing other machines on the local network from reading the user's deck. The Docker image runs the Python launcher as `nobody` with `--host 0.0.0.0`, and documented `docker run` commands publish `127.0.0.1:3000:3000`.

### Rejected approaches

- `Binding 0.0.0.0 by default in standalone launchers`: exposes local files and decks to the local network.
- `Running the container as root`: unnecessary for serving static files.

### Revisit when

- Users request a documented LAN-sharing mode for live talks.

---

## ADR-100 - Build-time zero-JS workflow guides with allowlisted presets

### Selected approach

`scripts/build-guides.mjs` compiles Markdown files in [`content/guides/`](../content/guides/) into static HTML pages (`/guides/` and `/guides/<slug>/`) plus auto-generated `sitemap.xml` (with git-derived `<lastmod>` dates) and `llms.txt` guide listings for both web (`--base /`) and offline/Docker (`--base ./`) builds.

- Each guide page reuses the compiled Tailwind stylesheet, ships zero JavaScript (`script-src 'none'` CSP) with `<meta name="referrer" content="no-referrer" />`, and embeds pre-rendered light/dark Mermaid 12 diagrams (`public/guides/diagrams/`) alongside collapsible Mermaid source blocks.
- Each guide owns one distinct product workflow with unique mechanics and limits (no synonym-swapped doorway pages).
- Interactive handoff links (`/#preset=<id>`, with `?preset=<id>` query fallback) resolve strictly against allowlisted static strings in `src/utils/guidePresets.ts`; using URL fragments keeps crawlers from indexing parameter variants while arbitrary Markdown is never read from URL parameters, preserving ADR-060 and ADR-070.
- The Node offline launcher resolves directory URLs to `index.html` when present (matching Python and Cloudflare Workers `html_handling: "auto-trailing-slash"`) and still answers `404` for directories without `index.html`. On Cloudflare Workers, `not_found_handling: "404-page"` serves the generated `404.html` with HTTP `404`. See [HTML Handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) and [Static Site Generation](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

### Rejected approaches

- `Client-side SPA routes for guides`: requires JavaScript execution before crawlers read guide content and adds client router weight to the viewer bundle.
- `Reading arbitrary Markdown from URL query strings or hashes`: introduces a reflected-content vector and breaks the untrusted-input boundary in ADR-060.
- `Synonym-per-page landing templates`: creates thin duplicate pages that violate Google Search doorway policies.

### Revisit when

- Guide pages need interactive client-side widgets or live diagram editing embedded inside the guide itself.

---

## Ideas Not Built

| Idea | Status | Reason | Reopen when |
| :--- | :--- | :--- | :--- |
| Replace PptxGenJS to clear `image-size` advisory | Rejected | PptxGenJS's `browser` field excludes `image-size`, so it never enters the shipped browser bundle. | PptxGenJS bundles `image-size` for browsers or drops the dependency. |
| Exclude `public/test-fixtures/` from production builds | Rejected | Two tiny SVGs (1.2 KB total) keep web, offline, and Docker Playwright suites identical without custom fixture servers. | Public asset hygiene requires removing test fixtures. |
| SVG render caching | Rejected | Adds SVG ID and theme-switching complexity without a measured speed bottleneck. | Real decks show measurable navigation lag. |
| Balanced parentheses in Markdown image destinations | Deferred | Regex simplicity outweighs a rare Markdown edge case. | A user reports a real image URL with nested parentheses. |
| Reuse loaded file name as export file name | Deferred | Adds state plumbing and filename sanitization for minor convenience. | Users ask for per-file export names. |
| Speaker notes in PowerPoint export | Deferred | No agreed Markdown speaker-notes syntax exists in this app. | Users request notes and a syntax is chosen. |
| Firefox/WebKit and Windows launcher CI jobs | Deferred | High CI maintenance for secondary coverage while Chromium and real HTTP launcher tests cover core channels. | A browser- or Windows-specific defect escapes current checks. |
| Numbered top-level repo layout (`010-docs/`, `090-tests/`) | Rejected | Vite, Playwright, Knip, and CI expect standard `src/`, `public/`, `docs/`, and `tests/` paths. | The repository becomes a multi-project monorepo. |
