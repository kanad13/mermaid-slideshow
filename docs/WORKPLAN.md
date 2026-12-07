# Development Roadmap

Implementation follows [CONTRIBUTING.md](CONTRIBUTING.md), verification follows
[TESTING.md](TESTING.md), and agent handoffs follow [`AGENTS.md`](../AGENTS.md).

## Product decisions

- Process Markdown and render diagrams in the browser; do not add an application backend.
- Keep remote images supported and disclose that the browser requests them from their hosts.
- Do not persist content, settings, or preferences.
- Support PDF and PowerPoint (`.pptx`) export; [DECISIONS.md](DECISIONS.md) records why each uses
  its current mechanism.
- Create exports in the browser; do not send content to a conversion service.
- Keep the viewer desktop-first and avoid unsupported mobile claims.
- Require a concrete security, support, or product reason for major dependency upgrades.
- Publish only through an explicit, validated release operation.

## 1. Engineering foundation

Status: **in progress**

Completed:

- Publishing runs only from validated `v*` tags whose version matches `package.json` and whose
  commit belongs to `master` history.
- Repository invariants and actionlint protect non-publishing validation on branches, pull requests,
  and `master`.
- Strict TypeScript covers every source and test file and runs during repository validation.
- The canonical validation command works without prebuilt artefacts, builds the web and offline
  distributions before checking them, and is the command CI invokes.
- Documentation validation rejects broken local links and heading anchors, missing npm scripts, and
  Markdown files outside the ownership graph.
- V8 coverage includes untested runtime source files and enforces the measured baseline for
  statements, branches, functions, and lines.
- Knip checks the real runtime, tool, validation, distribution, and test graph without dependency
  suppressions and rejects unused or unresolved code.
- The shared deterministic fixture deck and bundled local assets cover every required diagram,
  geometry, image state, error source, duplicate, and hostile Markdown value.
- Playwright Chromium runs against the production web build and the offline package, blocks
  external requests, and runs in repository validation and CI.
- `.nvmrc` names the Node floor, CI reads it, and a workflow invariant keeps it equal to
  `engines.node`.

Remaining:

- Define and run the fast, full, and release gates in `package.json` and CI.

Acceptance: each new gate rejects a representative defect, all documented commands exist, and a
merge cannot publish.

## 2. Security and correctness

Status: **in progress**

Completed:

- The Node offline launcher contains request paths to its folder and ignores query strings; real
  HTTP tests cover normal and hostile requests.
- Slides render Markdown-derived values through React only, and Mermaid runs with
  `securityLevel: 'strict'`.
- One shared Mermaid loader renders every diagram with a unique ID, removes failed scratch
  elements, and keeps no SVG markup cache.
- The editor derives slides during render, and slide sizing uses layout constraints.
- Mermaid, DOMPurify, and `uuid` are updated within their major versions, clearing every high or
  moderate production advisory that reaches the browser bundle.

Remaining:

- Update development dependencies within supported major versions; `npm audit` reports toolchain
  advisories with in-range fixes. The production audit lists only the accepted and deferred items in
  [DECISIONS.md](DECISIONS.md#ideas-not-built).
- Add CSP to every distribution.
- Decide whether the offline launchers bind to `127.0.0.1` by default, then harden and test the
  Docker runtime.
- Correct auto-hide layout.
- Bundle sample assets, replace string-built legal UI, and make privacy disclosures accurate.
- Remove remaining dead code, stale comments, and stale docs.

Acceptance: the complete fixture deck passes unit, browser, server, security, offline, and container
tests; an independent audit has no unresolved release blocker; all three channels are verified.

Publish the completed foundation under the next unused version, at least `v1.7.0`.

## 3. PDF and PowerPoint export

Status: **in progress**

Completed:

- PDF export prints an off-screen tree with one 16:9 landscape page per slide after every diagram
  and image settles or a bounded wait ends; failed slides print error cards.
- PowerPoint export builds a `.pptx` in the browser with native titles and PNG pictures.
- Browser tests check PDF page count, size, order, extracted text, rendered pages, and visual bounds,
  and PowerPoint slide count, order, text, error notes, and pictures for the full fixture deck.

Remaining:

- Generate and inspect both exports from the Docker build.
- Open a generated deck in PowerPoint, Keynote, and Google Slides and record the result.

Acceptance: both exports pass for the full fixture deck in every channel, and the manual import check
is recorded.

## 4. Theme

Status: **not started**

- Add `System`, `Light`, and `Dark` settings held only in React memory.
- Follow live `prefers-color-scheme` changes while using `System`.
- Apply the correct first paint without violating CSP.
- Re-render Mermaid for theme changes and serialize screen/print configuration.
- Cover editor, viewer, grid, controls, legal UI, errors, and PDF and PowerPoint output.

Acceptance: browser tests protect system and manual choices, no storage API is used, and a dark app
still produces light exports.

## Next task

Update development dependencies within their supported major versions: run `npm audit`, apply
in-range fixes that meet the release-age rule in
[CONTRIBUTING.md](CONTRIBUTING.md#dependencies-and-automation), confirm `npm audit --omit=dev` lists
only the items recorded in [DECISIONS.md](DECISIONS.md#ideas-not-built), and run
`npm run validate:all`.

## Backlog

- Parse balanced parentheses in Markdown image destinations.
- Complete an accessibility audit beyond controls changed by planned work.
- Add presenter affordances and display the loaded filename; use it as the export file name.
- Make header buttons and keyboard wrap-around agree at the first and last slide.
- Reconsider SVG caching only after correctness work; any design must pass duplicate sequence-diagram
  browser tests and account for every generated ID and reference.
