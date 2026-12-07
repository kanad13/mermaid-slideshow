# Work Plan

This plan looks forward only. Finished work lives in Git history and in [CHANGELOG.md](../CHANGELOG.md),
the constraints and choices behind it live in [DECISIONS.md](DECISIONS.md), implementation follows
[CONTRIBUTING.md](CONTRIBUTING.md), and verification follows [TESTING.md](TESTING.md).

## Active milestone

**Goal:** Release `v1.7.0`: a hardened app whose web, offline, and Docker channels pass the full
fixture deck and export it as PDF and PowerPoint.

**Acceptance:**

- `npm run validate:all` and `npm run test:docker` pass on the Node version in `.nvmrc`.
- `npm audit --omit=dev` lists only the items recorded in
  [DECISIONS.md](DECISIONS.md#ideas-not-built).
- A Content Security Policy protects every channel, and a browser test fails when it is removed.
- The privacy and legal notices render through React, close with Escape, and describe remote image
  requests, exports, and hosting accurately.
- A generated `.pptx` opens in PowerPoint, Keynote, and Google Slides, and the result is recorded in
  [TESTING.md](TESTING.md#release-evidence).

**Next action:** Split validation into fast, full, and release gates in `package.json` and CI. Make
each gate reject a representative defect, and update the command contract in
[TESTING.md](TESTING.md#command-contract).

**Blockers:** The PowerPoint, Keynote, and Google Slides check needs a person with those apps.
Publishing needs the maintainer's authorization.

## Remaining work for this milestone

1. Split validation into fast, full, and release gates in `package.json` and CI, each rejecting a
   representative defect (the next action).
2. On or after 2026-12-13, update `cross-spawn` to 7.1.2 or later within its major version, which
   clears a critical Windows advisory in development tooling; 7.1.2 is younger than the 14-day
   release-age rule allows today.
3. Add a Content Security Policy to the web build, the offline package, and the Docker image.
4. Replace the string-built privacy and legal modals in `src/components/Editor/Editor.tsx` with React
   dialogs, and update their text: name the controller and a private contact address, state that
   Cloudflare and GitHub Pages process IP addresses and on which legal basis, disclose remote image
   requests and exports, and date each revision, as
   [ADR-080](DECISIONS.md#adr-080---publish-a-legal-notice-and-a-privacy-notice-and-claim-only-what-the-code-enforces)
   requires. The maintainer supplies the identity and contact details and reviews the final text.
5. Restructure the landing page into a short value statement, a three-step "load, present, export"
   guide, the input area, and a privacy summary, with one `h1` and `h2` sections. Replace "Upload"
   and "No analytics or data collection" with wording that ADR-080 allows.
6. Correct the auto-hide layout of the viewer header.
7. Add a Windows offline-launcher smoke job and Firefox and WebKit release smoke projects.
8. Open a generated deck in PowerPoint, Keynote, and Google Slides, and record the result.
9. Tag `v1.7.0` after the maintainer approves the release.

## Next milestone: theme

**Goal:** Users choose `System`, `Light`, or `Dark`, held only in React memory.

**Acceptance:**

- The app follows live `prefers-color-scheme` changes while `System` is selected.
- The first paint uses the correct theme without violating the Content Security Policy.
- Mermaid re-renders on a theme change; editor, viewer, grid, controls, legal UI, and errors follow
  the theme.
- No storage API is used, and a dark app still produces light PDF and PowerPoint exports.

## Backlog

- Upgrade Vitest and `@vitest/coverage-v8` from 3 to the current major version. Critical and moderate
  advisories in `vitest`, `tinypool`, `glob`, and `minimatch` affect only the test tooling and have no
  fix within Vitest 3.
- Parse balanced parentheses in Markdown image destinations.
- Complete an accessibility audit beyond the controls that planned work changes.
- Show the loaded file name and use it as the export file name.
- Make header buttons and keyboard wrap-around agree at the first and last slide.
- Stop shipping `public/test-fixtures/` in production builds once browser tests can serve fixtures
  another way.
- Reconsider SVG caching only after correctness work; any design must pass the duplicate
  sequence-diagram browser test and account for every generated ID and reference.
