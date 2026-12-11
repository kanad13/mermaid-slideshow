# Work Plan

This plan looks forward only. Finished work lives in Git history and in [CHANGELOG.md](../CHANGELOG.md),
the constraints and choices behind it live in [DECISIONS.md](DECISIONS.md), implementation follows
[CONTRIBUTING.md](CONTRIBUTING.md), and verification follows [TESTING.md](TESTING.md).

## Active milestone

**Goal:** Release `v1.7.0`: a hardened app whose web, offline, and Docker channels pass the full
fixture deck, preserve editor text across viewer navigation, fix viewer header controls, export PDF
and PowerPoint cleanly, and ship accurate React-rendered privacy and legal notices.

**Acceptance:**

- `npm run validate:all` and `npm run test:docker` pass on the Node version in `.nvmrc`.
- `npm audit --omit=dev` lists only the items recorded in
  [DECISIONS.md](DECISIONS.md#ideas-not-built).
- Returning from the viewer to the editor preserves the loaded or pasted Markdown.
- The auto-hidden viewer header yields full slide height, and Escape closes Settings without leaving
  the slideshow.
- The privacy and legal notices render through React, close with Escape, and match
  [ADR-080](DECISIONS.md#adr-080---publish-a-legal-notice-and-a-privacy-notice-and-claim-only-what-the-code-enforces).
- A build-time `<meta>` Content Security Policy protects the web, offline, and Docker channels, and
  a browser test fails when it is removed.
- A generated `.pptx` opens in Keynote and Google Slides (and PowerPoint if available), and the
  result is recorded in [TESTING.md](TESTING.md#release-evidence).

**Next action:** Lift `markdownText` state into `src/App.tsx` so returning from the viewer to the
editor preserves the user's Markdown, with a failing-first test in `src/App.test.tsx`.

**Blockers:** The `.pptx` visual check needs manual inspection in presentation apps. Publishing
needs the maintainer's authorization.

## Remaining work for this milestone

1. Preserve Markdown text when returning from the viewer to the editor (`src/App.tsx`,
   `src/components/Editor/Editor.tsx`, and tests) — the next action.
2. Fix the auto-hide layout of the viewer header so hiding it frees vertical space for slides, and
   make Escape close `SettingsPanel` without exiting the slideshow
   (`src/components/Viewer/ViewerHeader.tsx`, `src/components/Settings/SettingsPanel.tsx`, and
   tests).
3. Replace the string-built privacy and legal modals in `src/components/Editor/Editor.tsx` with a
   shared React dialog (closing on Escape and backdrop click) using the concise, honest text in
   [ADR-080](DECISIONS.md#adr-080---publish-a-legal-notice-and-a-privacy-notice-and-claim-only-what-the-code-enforces)
   (no home postal address). In the same pass, make the surgical landing-page copy fixes in
   `EditorHeader.tsx` and `Instructions.tsx` ("Load" instead of "Upload", "No analytics or
   tracking", and remove the redundant self-link to `mermaid-slides.com`).
4. Inject one build-time `<meta http-equiv="Content-Security-Policy">` tag via `config/vite.config.js`
   so web, offline, and Docker all share it without breaking `npm run dev`, and add a browser test
   that fails if the policy is missing or weak.
5. Manual `.pptx` check in Keynote / Google Slides (plus PowerPoint if available), optional
   `npm update cross-spawn` on or after 2026-12-13, full release gate (`npm run validate:all` and
   `npm run test:docker`), and tag `v1.7.0` after maintainer approval.

## Next milestone: theme

**Goal:** Users choose `System`, `Light`, or `Dark`, held only in React memory.

**Acceptance:**

- The app follows live `prefers-color-scheme` changes while `System` is selected.
- The first paint uses the correct theme without violating the Content Security Policy.
- Mermaid re-renders on a theme change; editor, viewer, grid, controls, legal UI, and errors follow
  the theme.
- No storage API is used, and a dark app still produces light PDF and PowerPoint exports.

## Backlog

- On or after 2026-12-13, update `cross-spawn` to 7.1.2 or later within its major version to clear a
  Windows advisory in dev tooling (`eslint` and `@vitest/coverage-v8`), if not already done during
  release prep.
- Upgrade Vitest and `@vitest/coverage-v8` from 3 to the current major version. Advisories in
  `vitest`, `tinypool`, `glob`, and `minimatch` affect only the test tooling and have no fix within
  Vitest 3.
- Parse balanced parentheses in Markdown image destinations.
- Complete an accessibility audit beyond the controls that planned work changes.
- Show the loaded file name and use it as the export file name.
- Make header buttons and keyboard wrap-around agree at the first and last slide.
- Stop shipping `public/test-fixtures/` in production builds once browser tests can serve fixtures
  another way.
- Reconsider SVG caching only after correctness work; any design must pass the duplicate
  sequence-diagram browser test and account for every generated ID and reference.
