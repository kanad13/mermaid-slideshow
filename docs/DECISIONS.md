# Context and Decisions

This file holds the invariants that govern Mermaid Slides, the technical and product decisions made
within them, and the ideas the project does not build. Decisions are ordered from product behavior
to rendering, security, and distribution. Every record reflects the current system; Git history
holds earlier revisions. Read the matching section before proposing a change in the same area.

## Project context

- **Runtime:** The app runs entirely in the browser. Web, offline, and Docker channels serve the
  same static files; none has an application backend.
- **Data handling:** Markdown, diagrams, and exports are processed and saved on the user's device.
  The project operates no server that receives user content, and the app stores nothing in browser
  storage or cookies. The only requests carrying content-derived data are browser requests for
  remote image URLs named in the user's Markdown.
- **Input trust:** Markdown, Mermaid source, image URLs, and alt text are untrusted. They come from
  files users download or receive from others.
- **Audience:** People present diagrams from Markdown in a desktop browser and share the deck as a
  PDF or PowerPoint file. The viewer is desktop-first and makes no mobile claims.
- **Releases:** Publishing happens only through a validated `v*` tag operation.

**Revisit context when:** a channel gains a server-side component, the app stores user content, or
a feature requires a third-party service.

---

## 1. Product Experience and Presentation

### ADR-010 - Follow the OS color scheme natively without a manual toggle

#### Selected approach

The app follows the operating system's `prefers-color-scheme` setting automatically across both
light and dark modes, with no in-app toggle, no storage API, and no live mid-session diagram
re-rendering.

- `<meta name="color-scheme" content="light dark">` and `:root { color-scheme: light dark; }` adapt
  native browser surfaces (canvas, scrollbars, text inputs) on first paint without inline scripts,
  keeping the strict Content Security Policy intact.
- Tailwind compiles `dark:*` utilities with a print-isolated media variant
  (`@media (prefers-color-scheme: dark) { &:not(.print-deck, .print-deck *) }`), so dark mode
  paints before React mounts while the off-screen PDF print tree remains light.
- On-screen and thumbnail Mermaid renders check `prefers-color-scheme: dark` when each diagram
  renders. PDF and PowerPoint exports always force the light Mermaid theme and white slide
  backgrounds so exported decks print and project cleanly regardless of OS appearance.
- If a user flips the OS theme while a slide is open, CSS surfaces update immediately and the
  diagram SVG adopts the new theme on the next slide navigation or reload.

#### Rejected approaches

- `In-app System / Light / Dark switcher with live SVG re-rendering`: adds state plumbing, header
  or settings UI, `matchMedia` listeners across mounted slides, and theme-persistence expectations
  for a secondary workflow.
- `Persisting a theme choice in localStorage`: violates the zero-storage data-handling invariant
  and requires a pre-paint inline script that conflicts with `script-src 'self'`.
- `Dark-mode PDF and PowerPoint exports`: produces ink-heavy prints and inconsistent contrast on
  shared decks.

#### Revisit when

- Users routinely present in a color scheme that differs from their operating system setting and
  request an in-app override.

### ADR-020 - Advertise export in both headers while operating it from the viewer

#### Selected approach

Both the landing/editor header and the slideshow viewer header surface PDF and PowerPoint (`.pptx`)
export prominently so visitors immediately understand the app's full workflow (present, export vector
PDF, export editable PowerPoint). The interactive `ExportMenu`, `PrintDeck`, and `exportPptx`
pipeline remain mounted solely in the viewer header, keeping one execution path and avoiding
duplicate print portals or title-toggle state on the start screen.

Alternative distribution channels (Offline Package, Docker, VS Code extensions) live below the main
workspace so the value proposition and Markdown input sit above the fold.

#### Rejected approaches

- `Burying PDF and PowerPoint export in bottom-of-page instructions`: hides two flagship
  capabilities from first-time visitors and makes releases look unchanged.
- `Mounting ExportMenu in both the editor and the viewer`: duplicates print-portal lifecycle,
  status announcements, and export-option assumptions (`showTitles`) across two views.

#### Revisit when

- User feedback shows a strong demand for one-click conversion from the start screen without
  previewing slides first.

---

## 2. Rendering and Export

### ADR-030 - Render with the current Mermaid major version and its defaults

#### Selected approach

The app tracks Mermaid's current major version and uses Mermaid's own defaults for layout, look,
and palette so slides match Mermaid's editor and documentation: `redux-color` with `look: neo` in
light mode, and its built-in dark counterpart `redux-dark-color` when the OS prefers dark mode.

`mermaidRenderer.ts` serializes `mermaid.initialize()` and `mermaid.render()` behind a Promise
queue with `startOnLoad: false` and `securityLevel: 'strict'`. Setting the theme through
`mermaid.initialize()` places it below per-diagram YAML front matter and directives, so an author
who sets `config: { layout: dagre, look: classic, theme: default }` in front matter always wins.
Serializing renders prevents concurrent dark on-screen renders and light PDF/PowerPoint exports
from racing on Mermaid's global configuration.

Mermaid 12 lays out flowchart, state, class, ER, requirement, and use case diagrams with ELK. ELK
loads as a separate browser-cached chunk the first time such a diagram renders.

#### Rejected approaches

- `Injecting %%{init: {"theme": ...}}%% directives for dark mode`: directives are deprecated in
  Mermaid and override an author's own YAML front matter.
- `Forcing layout: dagre globally`: avoids the ELK download but makes slides differ from the same
  source rendered anywhere else.
- `Staying on Mermaid 11`: stops receiving fixes and carries a KaTeX advisory resolved in
  Mermaid 12.

#### Revisit when

- ELK makes common diagrams render noticeably slower than dagre, Mermaid adds stateless per-render
  config options, or Mermaid releases a new major version.

### ADR-040 - Export PDF through the browser print pipeline

#### Selected approach

PDF export mounts an off-screen `.print-deck` tree with one 13.333 × 7.5 inch page per slide, waits
until every diagram renders or fails and every image loads, fails, or times out, and opens the
browser print dialog. Diagrams remain vector graphics with selectable text, exports stay light even
under an OS dark theme, and the path requires no PDF library.

#### Rejected approaches

- `jsPDF with svg2pdf.js`: adds two dependencies and requires a second Mermaid render with SVG text
  labels because SVG-to-PDF translators do not lay out Mermaid's `<foreignObject>` HTML labels
  reliably.
- `Rasterized PDF pages`: text becomes unselectable and file size grows with page count.
- `Server-side conversion`: sends user content off the device, which the data-handling constraint
  forbids.
- `A Safari-specific page shape`: Safari ignores `@page { size }` and prints on the paper chosen in
  its dialog, so a 16:9 slide sits at the top of an A4 page. No automated test can print in WebKit,
  and the slide content is complete, so the README directs users to Chrome, Edge, or Firefox for
  exact 16:9 PDFs.

#### Revisit when

- Users need a one-click PDF download without the print dialog, Safari starts honoring
  `@page { size }`, or another supported browser stops honoring it.

### ADR-050 - Build PowerPoint files in the browser with PptxGenJS and PNG pictures

#### Selected approach

PowerPoint export loads PptxGenJS on demand with dynamic `import()`, so the viewer never downloads
it unless export runs. Each slide holds its title as native editable text and its diagram or image
as a PNG on a white slide background. Mermaid renders the export copy in light mode with SVG text
labels through a per-diagram directive, and the SVG is rasterized at up to three times its natural
size (capped at 4096 px per side). A slide that fails carries an error note instead of aborting the
deck.

#### Rejected approaches

- `Embedded SVG pictures`: PowerPoint versions before 2019 show only a PNG fallback, Google Slides
  does not import SVG pictures, and Mermaid's HTML labels do not render outside a browser.
- `Hand-written Open XML with JSZip`: requires roughly ten interdependent parts (theme, master,
  layout, relationships), and small mistakes trigger PowerPoint's repair dialog.
- `Editable PowerPoint shapes`: mapping Mermaid layouts to native shapes requires a separate
  renderer for every diagram type.

#### Revisit when

- PptxGenJS stops receiving releases while an advisory affects its browser build, or users ask to
  edit diagram shapes inside PowerPoint.

---

## 3. Security, Privacy, and Legal

### ADR-060 - Render Markdown-derived values only through React and strict Mermaid

#### Selected approach

Slide titles, image URLs, alt text, error messages, and diagram source reach the DOM only as React
text or attributes. Mermaid-produced SVG is the only injected markup, and Mermaid runs with
`securityLevel: 'strict'`, which encodes HTML in labels and removes `javascript:` link targets.

#### Rejected approaches

- `String-built innerHTML templates`: a quote in an image destination closes the attribute and runs
  an event handler.
- `securityLevel: 'loose'`: keeps `javascript:` URLs in diagram links.

#### Revisit when

- A feature needs Mermaid click callbacks, which requires a design that never evaluates diagram
  text as code.

### ADR-070 - Inject a build-time meta Content Security Policy across all channels

#### Selected approach

A build-only Vite plugin in [`config/vite.config.js`](../config/vite.config.js) prepends one
`<meta http-equiv="Content-Security-Policy">` tag to built `index.html`. Because the web app,
offline package, and Docker image all serve Vite's built HTML, every channel enforces one policy
without duplicating header configuration across Cloudflare, Node, Python, and Docker, while
`npm run dev` keeps Vite HMR working.

- Scripts stay restricted to bundled origin files (`script-src 'self'`), and plugins, frames, base
  overrides, and form posts are disabled (`object-src 'none'`, `frame-src 'none'`,
  `base-uri 'none'`, `form-action 'none'`).
- `style-src 'self' 'unsafe-inline'` stays allowed because Mermaid 12 injects inline `<style>`
  elements inside rendered SVGs and inline layout styles on controls.
- `img-src 'self' data: blob: https: http:` and `connect-src 'self' blob: data:` allow PowerPoint
  SVG blob rasterization, PNG data URLs, and remote image URLs named in user Markdown.

#### Rejected approaches

- `Per-channel HTTP response headers`: GitHub Pages cannot set custom headers without Cloudflare
  rules, and repeating the policy across Cloudflare, `start-server.js`, `start-server.py`, and
  Docker creates four places to drift.
- `Hard-coding the meta tag in source index.html`: breaks Vite dev-server inline HMR scripts.

#### Revisit when

- A channel needs directives unsupported in `<meta>` tags (such as `frame-ancestors` or reporting),
  or Mermaid stops requiring inline SVG styles.

### ADR-080 - Publish a legal notice and a privacy notice, and claim only what the code enforces

#### Selected approach

The maintainer lives in Germany and the web app is public, so German and EU rules apply even though
the app is free and non-commercial. The app publishes concise, transparent notices in React dialogs
and keeps public wording strictly aligned with what the code and hosting enforce.

- **Legal notice:** Names the maintainer, states the non-commercial open-source purpose, links to
  the GitHub repository, and provides GitHub Issues as the public contact channel. By explicit
  maintainer decision, **no private home postal address or personal email is published**. While
  § 18(1) of the state media treaty ([MStV](https://www.gesetze-bayern.de/Content/Document/MStV-18))
  formally asks for a name and reachable postal address for public sites outside purely personal or
  family circles (statutory cap up to 50,000 euros, enforced by state media authorities), § 5 DDG
  (commercial services) does not apply while the site has no income, ads, donations, or affiliate
  links. The maintainer accepts the low administrative risk of omitting a home address rather than
  publishing private contact data.
- **Privacy notice:** Because the hosting providers, Cloudflare (CDN) and GitHub Pages (static
  host), receive every web visitor's IP address, the app keeps a plain-language privacy notice
  separate from the legal notice and covers:
  - that the app holds no user data (local Markdown parsing, Mermaid rendering, and PDF/PowerPoint
    export; no backend, accounts, analytics, tracking, cookies, or browser storage);
  - what leaves the device on the web channel (IP address and standard request metadata received by
    Cloudflare and GitHub Pages to deliver the page; the offline package and Docker image avoid
    these hosting requests);
  - remote image URLs in user Markdown (requested directly by the user's browser when viewing and
    again when exporting PowerPoint, never visible to Mermaid Slides because the complete app runs
    in the browser);
  - GitHub Issues as the contact channel for any questions, plus the revision date. By explicit
    maintainer decision, formal GDPR boilerplate (such as Art. 6(1)(f) citations and supervisory
    authority complaint text) is omitted because the project collects and holds no user data.
- **Claim wording:** Public text states only what the code or hosting enforces. "Nothing is
  uploaded", "no account, analytics, or tracking", and "the app stores nothing in browser storage or
  cookies" hold. Unqualified "no data collection" and "never leaves your browser" do not, because
  web hosting providers receive IP addresses and remote image hosts receive requests; qualify them
  with "your Markdown" or "your content".
- **Not applicable while the app stays as it is:** a cookie banner (the app sets no cookies and the
  site serves none), the Digital Services Act (the app hosts no user content), and the accessibility
  law BFSG (covers commercial services for consumers).

#### Rejected approaches

- `Publishing a private home address or personal email in the legal notice`: disproportionate
  personal-privacy risk for a zero-revenue open-source project; the maintainer prefers transparency
  through name and GitHub Issues unless a c/o address or official request warrants a change.
- `Removing the privacy notice altogether`: inaccurate for the hosted web channel, because
  Cloudflare and GitHub Pages log visitor IP addresses and Markdown remote images contact external
  hosts.
- `Broad claims such as "we collect no data"`: false for the hosted channel and weakens trust in
  accurate claims.

#### Revisit when

- The site adds ads, donations, affiliate links, accounts, analytics, or any server that receives
  user content.
- The maintainer adopts a c/o mailing service, receives an official notice regarding § 18(1) MStV,
  changes hosting providers, or moves outside Germany.

---

## 4. Distribution, Runtime, and Verification

### ADR-090 - Serve offline launchers on loopback only

#### Selected approach

The Node and Python launchers listen on `127.0.0.1` unless `--host` names another address, so only
the user's own computer can open the deck. The Docker image runs the Python launcher as `nobody`
with `--host 0.0.0.0`, because a container must listen on its own interface for port publishing,
and the documented `docker run` publishes the port as `127.0.0.1:3000:3000`.

#### Rejected approaches

- `Listening on all interfaces by default`: anyone on the same network can read the deck and every
  file in the package folder.
- `Running the container as root`: the launcher only reads static files and needs no privileges.

#### Revisit when

- Users need to present to other machines from the launcher; add an explicit, documented sharing
  mode rather than a wider default.

### ADR-100 - Build on the Active LTS Node line

#### Selected approach

Node.js builds, tests, and serves the app during development; users never need it because every
channel ships static files. The project therefore builds on the Active LTS line instead of the
oldest maintained one. `package.json` `engines.node` names the first LTS release of that line,
`.nvmrc` repeats it, and CI reads `.nvmrc`. A workflow invariant fails when the two disagree.

The offline Node launcher is a separate runtime. It uses only `http`, `fs`, `path`, and
`child_process`, so it does not require Node 26.

#### Rejected approaches

- `Supporting the oldest maintained LTS line`: holds the toolchain back for contributors who can
  install the current LTS release with one command.
- `A hard-coded CI version`: drifts from `engines.node` without any check noticing.
- `Tracking the Current (odd or pre-LTS) line`: changes every six months and reaches end of life
  quickly.

#### Revisit when

- A new line reaches Active LTS, or a required tool raises its minimum version.

### ADR-110 - Test real browsers against every shipped channel

#### Selected approach

Playwright drives Chromium against the built web output, the offline package served by its own Node
launcher, and the Docker image. Tests load the shared fixture deck through the file input, block
every request that leaves the serving origin, verify light and dark OS color schemes, and inspect
exported PDF and PowerPoint files outside the browser. Retries stay at zero so intermittent
failures surface as defects. The Docker project runs in CI and on request because not every machine
runs a Docker daemon.

#### Rejected approaches

- `jsdom with a mocked Mermaid`: cannot prove rendering, layout, CSS dark-mode paint, print output,
  or file downloads; stays the unit layer.
- `Screenshot comparison as the primary check`: pixel baselines differ across machines; geometric,
  computed-style, and text assertions catch defects with less upkeep.
- `Testing only the web build`: the offline launcher and Docker image fail in ways the web build
  cannot show, such as unreadable files for the container's non-root user.

#### Revisit when

- Firefox or WebKit behavior diverges in a way the Chromium suite cannot catch; add those projects
  for release smoke tests as [TESTING.md](TESTING.md#browser-and-visual-policy) describes.

---

## Ideas not built

| Idea                                                               | Verdict | Why not now                                                                                                                                              | Reopen when                                                                    |
| ------------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Manual `System`/`Light`/`Dark` toggle and live SVG re-rendering    | Reject  | Native OS `prefers-color-scheme` covers dark mode cleanly with zero UI clutter, state plumbing, or storage                                               | Users ask to override their OS theme inside the app                            |
| SVG render caching                                                 | Reject  | Premature optimization; complicates duplicate-diagram SVG ID isolation and theme switching without a measured speed issue                                | Real decks show measurable render lag on slide navigation                      |
| Stop shipping `public/test-fixtures/` in production builds         | Reject  | Two tiny SVGs keep web, offline, and Docker Playwright suites identical without maintaining separate fixture-serving harnesses                            | Bundle size or public asset hygiene requires removing test fixtures            |
| Standalone accessibility audit beyond touched controls             | Reject  | Enforcing keyboard access, focus rings, labels, and contrast on touched components covers active changes without churn                                   | Users report accessibility gaps on untouched surfaces                          |
| Parse balanced parentheses in Markdown image destinations          | Defer   | Regex simplicity outweighs a rare Markdown edge case                                                                                                     | A user reports a real image URL containing nested parentheses                  |
| Align header button disablement with keyboard wrap-around          | Defer   | Minor cosmetic difference at slide boundaries; does not block navigation                                                                                 | Users report confusion at the first or last slide                              |
| Show loaded file name and reuse it as the export file name         | Defer   | Adds state plumbing and filename sanitization across views for a minor convenience                                                                       | Users ask for per-file export names                                            |
| Speaker notes in PowerPoint export                                 | Defer   | Markdown has no agreed notes syntax in this app                                                                                                          | Users request notes and a syntax is chosen                                     |
| Replace PptxGenJS to clear the `image-size` advisory               | Reject  | PptxGenJS's `browser` field excludes `image-size`, so the vulnerable parsers never reach the shipped bundle                                              | PptxGenJS bundles `image-size` for browsers, or a release drops the dependency |
| Prettier format check in validation                                | Defer   | Most files do not match `.prettierrc`; enforcing it reformats them in one unreviewable change                                                            | A refactor touches most files anyway                                           |
| Windows offline-launcher CI job                                    | Defer   | Node and Python launchers are tested over HTTP in `test:server`; adding Windows CI runners adds maintenance for a small batch wrapper                    | A Windows-specific launcher defect escapes local checks                        |
| Firefox and WebKit browser projects in CI                          | Defer   | Adding extra browser engines increases CI runtime and flake maintenance; Chromium exercises every shipped channel                                        | A browser-specific defect escapes the Chromium suite                           |
| Split validation into fast, full, and release gates                | Reject  | `validate:all` and focused scripts already exist in `package.json`; adding tiered gates adds CI churn without product value                              | `validate:all` becomes too slow for routine local or CI runs                   |
| Rename folders to numbered layout (`010-docs/`, `090-tests/`)      | Reject  | Vite, Playwright, Knip, CI, and the documentation validator depend on `public/`, `src/`, `docs/`, and `tests/`; renaming adds churn without user value   | The repository adopts a multi-project layout                                   |
