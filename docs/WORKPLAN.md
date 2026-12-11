# Work Plan

This plan looks forward only. Finished work lives in Git history and in [CHANGELOG.md](../CHANGELOG.md),
the constraints and choices behind it live in [DECISIONS.md](DECISIONS.md), implementation follows
[CONTRIBUTING.md](CONTRIBUTING.md), and verification follows [TESTING.md](TESTING.md).

## Active milestone

**Goal:** Release `v1.7.0`: a hardened, visually refreshed app whose web, offline, and Docker
channels pass the full fixture deck, follow the OS light/dark theme natively, showcase slideshow
plus PDF and PowerPoint export cleanly in both headers, preserve editor text across viewer
navigation, fix viewer header controls, export light PDF and PowerPoint decks cleanly, and ship
accurate React-rendered privacy and legal notices.

**Acceptance:**

- `npm run validate:all` and `npm run test:docker` pass on the Node version in `.nvmrc`.
- `npm audit --omit=dev` lists only the items recorded in
  [DECISIONS.md](DECISIONS.md#ideas-not-built).
- The app follows the OS `prefers-color-scheme` on first paint without violating the Content
  Security Policy or using browser storage; Mermaid diagrams match the OS theme on screen while PDF
  and PowerPoint exports remain light.
- The landing page and viewer header present a cohesive light/dark design that advertises PDF and
  PowerPoint export in both headers while operating export from the viewer.
- Returning from the viewer to the editor preserves the loaded or pasted Markdown.
- The auto-hidden viewer header yields full slide height, and Escape closes Settings without leaving
  the slideshow.
- The privacy and legal notices render through React, close with Escape, and match
  [ADR-080](DECISIONS.md#adr-080---publish-a-legal-notice-and-a-privacy-notice-and-claim-only-what-the-code-enforces).
- A build-time `<meta>` Content Security Policy protects the web, offline, and Docker channels, and
  a browser test fails when it is removed.
- A generated `.pptx` opens in Keynote and Google Slides (and PowerPoint if available), and the
  result is recorded in [TESTING.md](TESTING.md#release-evidence).

**Next action:** Implement native OS light/dark theming (CSS, Tailwind print-isolated media
variant, and serialized OS-aware Mermaid rendering with light exports), then execute the full
landing-page and viewer UI redesign.

**Blockers:** The `.pptx` visual check needs manual inspection in presentation apps. Publishing
needs the maintainer's authorization.

## Remaining work for this milestone

1. Native OS light/dark theme across CSS, Tailwind, and Mermaid 12 rendering (with light PDF/PPTX
   export isolation and browser tests).
2. Full light/dark UI redesign of the landing page, Editor, and Viewer with PDF and PowerPoint
   export advertised in both headers (operated from the viewer) and updated test coverage.
3. Full repository evergreen sync (`repo-evergreen-sync`) and verification gates.
4. Manual `.pptx` check in Keynote / Google Slides (plus PowerPoint if available), optional
   `npm update cross-spawn` on or after 2026-12-13, bump `package.json` and `package-lock.json` to
   `1.7.0`, finalize `CHANGELOG.md`, run `npm run validate:all` and `npm run test:docker`, merge to
   `master`, and tag `v1.7.0` after maintainer approval.

## Backlog

- On or after 2026-12-13, update `cross-spawn` to 7.1.2 or later within its major version to clear a
  Windows advisory in dev tooling (`eslint` and `@vitest/coverage-v8`), if not already done during
  release prep.
- Upgrade Vitest and `@vitest/coverage-v8` from 3 to 5 (`5.1.2` or later) to clear dev-tooling
  advisories in `vitest`, `tinypool`, `glob`, and `minimatch`.
