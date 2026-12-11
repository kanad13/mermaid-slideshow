# Context and Decisions

This file holds the constraints that shape Mermaid Slides, the enduring technical choices made within
them, and the ideas it does not build. Every record is a current rule; Git history holds earlier
versions. Read the matching record before you propose a change in the same area.

## Project context

- **Runtime:** The app runs entirely in the browser. Web, offline, and Docker channels serve the same
  static files; none has an application backend.
- **Data handling:** Markdown, diagrams, and exports are processed and saved on the user's device.
  The project operates no server that receives user content, and the app stores nothing in browser
  storage or cookies. The only requests that carry content-derived data are the browser's requests
  for remote image URLs that the user's Markdown names.
- **Input trust:** Markdown, Mermaid source, image URLs, and alt text are untrusted. They come from
  files that users download or receive from others.
- **Audience:** People present diagrams from Markdown in a desktop browser and share the result as a
  PDF or a PowerPoint deck. The viewer is desktop-first and makes no mobile claims.
- **Releases:** Publishing happens only through a validated `v*` tag operation.

**Revisit context when:** a channel gains a server-side component, the app starts to store user
content, or a feature needs a third-party service.

---

## ADR-010 - Export PDF through the browser print pipeline

### Selected approach

PDF export mounts an off-screen print tree with one 13.333 × 7.5 inch page per slide, waits until
every diagram renders or fails and every image loads, fails, or times out, and then opens the
browser print dialog. Diagrams stay vector graphics with selectable text, and the path needs no
dependency.

### Rejected approaches

- `jsPDF with svg2pdf.js`: it adds two dependencies, and every export would need a second Mermaid
  render with SVG text labels because Mermaid places flowchart, class, and state labels in
  `<foreignObject>` HTML, which SVG-to-PDF translators do not lay out reliably.
- `Rasterized PDF pages`: text becomes unselectable and file size grows with page count.
- `Server-side conversion`: it sends user content off the device, which the data-handling
  constraint forbids.
- `A Safari-specific page shape`: Safari ignores `@page { size }` and prints on the paper chosen in
  its dialog, so a 16:9 slide sits at the top of an A4 page. Its viewport units and print media
  queries follow the window, not the paper, so only a second print layout chosen by browser vendor
  can fill the page. No automated test can print in WebKit, and the slide content is already
  complete, so the README directs users to Chrome, Edge, or Firefox instead.

### Revisit when

- Users need a one-click PDF download without the print dialog, Safari starts honoring
  `@page { size }`, or another supported browser stops honoring it.

## ADR-020 - Build PowerPoint files in the browser with PptxGenJS and PNG pictures

### Selected approach

PowerPoint export loads PptxGenJS on demand, so the viewer never downloads it unless export runs.
Each slide holds its title as native text and its diagram or image as a PNG. Mermaid renders the
export copy with SVG text labels through a per-diagram directive, and the SVG is rasterized at up to
three times its natural size. A slide that fails carries an error note instead of aborting the deck.

### Rejected approaches

- `Embedded SVG pictures`: PowerPoint versions before 2019 show only the PNG fallback, Google
  Slides does not import SVG pictures, and Mermaid's HTML labels do not render outside a browser.
- `Hand-written Open XML with JSZip`: the package needs about ten interdependent parts (theme,
  master, layout, relationships), and a small mistake triggers PowerPoint's repair dialog.
- `Editable PowerPoint shapes`: mapping Mermaid layouts to native shapes is a separate renderer for
  every diagram type.

### Revisit when

- PptxGenJS stops receiving releases while an advisory affects its browser build, or users ask to
  edit diagram shapes inside PowerPoint.

## ADR-030 - Render Markdown-derived values only through React

### Selected approach

Slide titles, image URLs, alt text, error messages, and diagram source reach the DOM as React text
or attributes. Mermaid-produced SVG is the only injected markup, and Mermaid runs with
`securityLevel: 'strict'`, which sanitizes `javascript:` link targets.

### Rejected approaches

- `String-built innerHTML templates`: a quote in an image destination closes the attribute and runs
  an event handler.
- `securityLevel: 'loose'`: it keeps `javascript:` URLs in diagram links.

### Revisit when

- A feature needs Mermaid click callbacks; that requires a design that never evaluates diagram text
  as code.

## ADR-040 - Test real browsers against every shipped channel

### Selected approach

Playwright drives Chromium against the built web output, the offline package served by its own Node
launcher, and the Docker image. Tests load the shared fixture deck through the file input, block
every request that leaves the serving origin, and inspect exported PDF and PowerPoint files outside
the browser. Retries stay at zero so an intermittent failure surfaces as a defect. The Docker project
runs in CI and on request, because not every machine runs a Docker daemon.

### Rejected approaches

- `jsdom with a mocked Mermaid`: it cannot prove rendering, layout, print output, or file downloads.
  It stays the unit layer.
- `Screenshot comparison as the primary check`: pixel baselines differ across machines; geometric
  and text assertions catch the same defects with less upkeep.
- `Testing only the web build`: the offline launcher and the Docker image fail in ways the web build
  cannot show, such as unreadable files for the container's non-root user.

### Revisit when

- Firefox or WebKit behavior diverges in a way the Chromium suite cannot catch; add those projects
  for release smoke tests as [TESTING.md](TESTING.md#browser-and-visual-policy) describes.

## ADR-050 - Build on the Active LTS Node line

### Selected approach

Node.js builds, tests, and serves the app during development; users never need it, because every
channel ships static files. The project therefore builds on the Active LTS line instead of the
oldest maintained one. `package.json` `engines.node` names the first LTS release of that line,
`.nvmrc` repeats it, and CI reads `.nvmrc`. A workflow invariant fails when the two disagree.

The offline Node launcher is a separate runtime. It uses only `http`, `fs`, `path`, and
`child_process`, so it does not require Node 26.

### Rejected approaches

- `Supporting the oldest maintained LTS line`: it holds the toolchain back for contributors who can
  install the current LTS release with one command.
- `A hard-coded CI version`: it drifts from `engines.node` without any check noticing.
- `Tracking the Current (odd or pre-LTS) line`: it changes every six months and reaches end of life
  quickly.

### Revisit when

- A new line reaches Active LTS, or a required tool raises its minimum version.

## ADR-060 - Render with the current Mermaid major version and its defaults

### Selected approach

The app tracks Mermaid's current major version and keeps Mermaid's own defaults for layout, look,
and theme, so a slide matches what its author sees in Mermaid's editor and documentation. The app
sets only `startOnLoad: false` and `securityLevel: 'strict'`. An author who wants the older dagre
layout or classic colors sets them per diagram in front matter (`config: { layout: dagre, look:
classic, theme: default }`).

Mermaid 12 lays out flowchart, state, class, ER, requirement, and use case diagrams with ELK. ELK
loads as a separate 464 kB (gzip) chunk the first time such a diagram renders, and the browser
caches it after that.

### Rejected approaches

- `Forcing layout: dagre globally`: it avoids the ELK download but makes slides differ from the
  same source rendered anywhere else.
- `Staying on Mermaid 11`: it stops receiving fixes, and its KaTeX dependency carries an advisory
  that Mermaid 12 resolves.

### Revisit when

- ELK makes common diagrams render noticeably slower than dagre, or Mermaid releases a new major
  version.

## ADR-070 - Serve offline launchers on loopback only

### Selected approach

The Node and Python launchers listen on `127.0.0.1` unless `--host` names another address, so only
the user's own computer can open the deck. The Docker image runs the Python launcher as `nobody` with
`--host 0.0.0.0`, because a container must listen on its own interface for port publishing, and the
documented `docker run` publishes the port as `127.0.0.1:3000:3000`.

### Rejected approaches

- `Listening on all interfaces by default`: anyone on the same network can read the deck and every
  file in the package folder.
- `Running the container as root`: the launcher only reads static files and needs no privileges.

### Revisit when

- Users need to present to other machines from the launcher; add an explicit, documented sharing
  mode rather than a wider default.

## ADR-080 - Publish a legal notice and a privacy notice, and claim only what the code enforces

### Selected approach

The maintainer lives in Germany and the web app is public, so German and EU rules are evaluated even
though the app is free and earns nothing. The app publishes concise, transparent notices in React
dialogs and keeps public wording strictly aligned with what the code and hosting do.

- **Legal notice:** Names the maintainer, states the non-commercial open-source purpose, links to
  the GitHub repository, and provides GitHub Issues as the public contact channel. By explicit
  maintainer decision, **no private home postal address or personal email is published**. While §
  18(1) of the state media treaty ([MStV](https://www.gesetze-bayern.de/Content/Document/MStV-18))
  formally asks for a name and reachable postal address for public sites outside purely personal or
  family circles (statutory cap up to 50,000 euros, enforced by state media authorities), § 5 DDG
  (commercial services) does not apply while the site has no income, ads, donations, or affiliate
  links. The maintainer accepts the low administrative risk of omitting a home address rather than
  publishing private contact data.
- **Privacy notice:** Because the hosting providers, Cloudflare (proxy) and GitHub Pages (origin),
  receive every web visitor's IP address, the GDPR applies to `mermaid-slides.com`. The notice stays
  short and covers:
  - what stays on the user's device (Markdown parsing, Mermaid rendering, PDF and PowerPoint export;
    no app cookies, browser storage, accounts, analytics, or uploads);
  - what leaves the device on the web channel (IP address and standard request metadata received by
    Cloudflare and GitHub Pages for secure delivery under Art. 6(1)(f) GDPR, legitimate interest,
    with US transfers under the EU-U.S. Data Privacy Framework and standard contractual clauses; the
    offline package and Docker image avoid third-party hosting requests);
  - remote image URLs in user Markdown (the browser requests those third-party hosts directly when
    viewing and again when exporting PowerPoint);
  - GDPR visitor rights (access, correction, deletion, objection, and complaint to a supervisory
    authority), the controller's name and GitHub Issues contact (without a home address or personal
    email), and the revision date.
- **Claim wording:** Public text states only what the code or hosting enforces. "Nothing is
  uploaded", "no account, analytics, or tracking", and "the app stores nothing in browser storage or
  cookies" hold. Unqualified "no data collection" and "never leaves your browser" do not, because
  the web hosting providers receive IP addresses and remote image hosts receive requests; qualify
  them with "your Markdown" or "your content".
- **Not applicable while the app stays as it is:** a cookie banner (the app sets no cookies and the
  site serves none), the Digital Services Act (the app hosts no user content), and the accessibility
  law BFSG (it covers commercial services for consumers).

### Rejected approaches

- `Publishing a private home address or personal email in the legal notice`: disproportionate
  personal-privacy risk for a zero-revenue open-source project; the maintainer prefers transparency
  through name and GitHub Issues unless a c/o address or official request warrants a change.
- `Removing the privacy notice altogether`: inaccurate for the hosted web channel, because
  Cloudflare and GitHub Pages log visitor IP addresses and Markdown remote images contact external
  hosts.
- `Broad claims such as "we collect no data"`: they are false for the hosted channel and weaken
  trust in the accurate claims.

### Revisit when

- The site adds ads, donations, affiliate links, accounts, analytics, or any server that receives
  user content.
- The maintainer adopts a c/o mailing service, receives an official notice regarding § 18(1) MStV,
  changes hosting providers, or moves outside Germany.

## ADR-090 - Inject a build-time meta Content Security Policy across all channels

### Selected approach

A build-only Vite plugin in [`config/vite.config.js`](../config/vite.config.js) prepends one
`<meta http-equiv="Content-Security-Policy">` tag to built `index.html`. Because the web app,
offline package, and Docker image all serve Vite's built HTML, every channel enforces the same
policy without duplicating header config across Cloudflare, Node, Python, and Docker, while
`npm run dev` keeps Vite HMR working.

- Scripts stay restricted to bundled origin files (`script-src 'self'`), and plugins, frames, base
  overrides, and form posts are disabled (`object-src 'none'`, `frame-src 'none'`,
  `base-uri 'none'`, `form-action 'none'`).
- `style-src 'self' 'unsafe-inline'` stays allowed because Mermaid 12 injects inline `<style>`
  elements inside rendered SVGs and inline layout styles on controls.
- `img-src 'self' data: blob: https: http:` and `connect-src 'self' blob: data:` allow PowerPoint
  SVG blob rasterization, PNG data URLs, and remote image URLs named in user Markdown.

### Rejected approaches

- `Per-channel HTTP response headers`: GitHub Pages cannot set custom headers without Cloudflare
  rules, and repeating the policy across Cloudflare, `start-server.js`, `start-server.py`, and
  Docker creates four places to drift.
- `Hard-coding the meta tag in source index.html`: breaks Vite dev-server inline HMR scripts.

### Revisit when

- A channel needs directives unsupported in `<meta>` tags (such as `frame-ancestors` or reporting),
  or Mermaid stops requiring inline SVG styles.

## Ideas not built

| Idea                                                               | Verdict | Why not now                                                                                                                                               | Reopen when                                                                    |
| ------------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Rename folders to numbered layout (`010-docs/`, `090-tests/`)      | Reject  | Vite, Playwright, Knip, CI, and the documentation validator depend on `public/`, `src/`, `docs/`, and `tests/`; renaming adds churn without user value    | The repository adopts a multi-project layout                                   |
| Split validation into fast, full, and release gates                | Reject  | `validate:all` and focused scripts already exist in `package.json`; adding tiered gates and synthetic defect checks adds CI churn without product value   | `validate:all` becomes too slow for routine local or CI runs                   |
| Full landing-page layout restructure                               | Reject  | Surgical copy fixes remove inaccurate privacy wording and the redundant self-link without redesign churn                                                  | User feedback shows visitors struggle to start a deck with the current layout  |
| Prettier format check in validation                                | Defer   | Most files do not match `.prettierrc`; enforcing it reformats them in one unreviewable change                                                             | A refactor touches most files anyway                                           |
| Speaker notes in PowerPoint export                                 | Defer   | Markdown has no agreed notes syntax in this app                                                                                                           | Users request notes and a syntax is chosen                                     |
| Windows offline-launcher CI job                                    | Defer   | Node and Python launchers are tested over HTTP in `test:server`; adding Windows CI runners adds maintenance for a small batch wrapper                     | A Windows-specific launcher defect escapes local checks                        |
| Firefox and WebKit browser projects in CI                          | Defer   | Adding extra browser engines increases CI runtime and flake maintenance; Chromium exercises every shipped channel                                         | A browser-specific defect escapes the Chromium suite                           |
| Replace PptxGenJS to clear the `image-size` advisory               | Reject  | PptxGenJS's `browser` field excludes `image-size`, so the vulnerable parsers never reach the shipped bundle                                               | PptxGenJS bundles `image-size` for browsers, or a release drops the dependency |
