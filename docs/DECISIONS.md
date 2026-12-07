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

The maintainer lives in Germany and the web app is public, so German and EU rules apply even though
the app is free and earns nothing.

- **Legal notice:** § 18(1) of the state media treaty
  ([MStV](https://www.gesetze-bayern.de/Content/Document/MStV-18)) applies to every public site
  that does not serve only personal or family purposes. The notice names the maintainer and gives a
  postal address in Germany where legal mail reaches them. A post-office box does not qualify; a
  c/o address qualifies only when mail delivered there reaches the maintainer. An email address
  also covers § 5 DDG, which applies if the site ever carries ads, donations, or affiliate links.
- **Privacy notice:** The hosting providers, Cloudflare (proxy) and GitHub Pages (origin), receive
  every visitor's IP address, and the maintainer chose them, so the GDPR applies and the maintainer
  is the controller. The notice names the controller and a contact address, the purpose (secure
  delivery of the site), the legal basis (Art. 6(1)(f) GDPR, legitimate interest), the recipients,
  the transfer to the United States, the storage period, the visitor's rights, and the right to
  complain to a supervisory authority. It also discloses that remote image URLs in a user's
  Markdown make the browser contact those hosts, and that exports are built and saved on the
  device. Each revision carries its date.
- **Claim wording:** Public text states only what the code or hosting enforces. "Nothing is
  uploaded", "no account, analytics, or tracking", and "the app stores nothing in browser storage or
  cookies" hold. "No data collection" and "never leaves your browser" do not, because the hosting
  providers log IP addresses and remote image hosts receive requests; qualify them with "your
  Markdown" or "your content".
- **Not applicable while the app stays as it is:** a cookie banner (the app sets no cookies and the
  site serves none), the Digital Services Act (the app hosts no user content), and the accessibility
  law BFSG (it covers commercial services for consumers).

### Rejected approaches

- `No legal notice because the site is non-commercial`: the MStV duty depends on public reach, not
  on income. Omitting name or address is an administrative offence under § 115(1) sentence 2 no. 1
  MStV, with a fine of up to 50,000 euros, enforced by the state media authority.
- `A post-office box as the notice address`: German guidance and courts do not accept it, because
  legal documents cannot be served there.
- `Broad claims such as "we collect no data"`: they are false for the hosted channel and weaken
  trust in the accurate claims.

### Revisit when

- The site adds ads, donations, affiliate links, accounts, analytics, or any server that receives
  user content.
- The hosting provider changes, or the maintainer moves outside Germany.

## Ideas not built

| Idea                                                          | Verdict | Why not now                                                                                                                                            | Reopen when                                                                    |
| ------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Rename folders to numbered layout (`010-docs/`, `090-tests/`) | Reject  | Vite, Playwright, Knip, CI, and the documentation validator depend on `public/`, `src/`, `docs/`, and `tests/`; renaming adds churn without user value | The repository adopts a multi-project layout                                   |
| Prettier format check in validation                           | Defer   | Most files do not match `.prettierrc`; enforcing it reformats them in one unreviewable change                                                          | A refactor touches most files anyway                                           |
| Speaker notes in PowerPoint export                            | Defer   | Markdown has no agreed notes syntax in this app                                                                                                        | Users request notes and a syntax is chosen                                     |
| Firefox and WebKit browser projects on every change           | Defer   | Release smoke tests cover them at lower CI cost                                                                                                        | A browser-specific defect escapes the Chromium suite                           |
| Replace PptxGenJS to clear the `image-size` advisory          | Reject  | PptxGenJS's `browser` field excludes `image-size`, so the vulnerable parsers never reach the shipped bundle                                            | PptxGenJS bundles `image-size` for browsers, or a release drops the dependency |
