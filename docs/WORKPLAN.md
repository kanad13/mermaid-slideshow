# Work Plan

This plan looks forward only. Finished work lives in Git history and in [CHANGELOG.md](../CHANGELOG.md),
the constraints and choices behind it live in [DECISIONS.md](DECISIONS.md), implementation follows
[CONTRIBUTING.md](CONTRIBUTING.md), and verification follows [TESTING.md](TESTING.md).

## Active milestone

**Goal:** Complete `v1.7.0` post-release verification and keep dev tooling free of known
advisories.

**Acceptance:**

- Post-release checks in [DEPLOYMENT.md](DEPLOYMENT.md#post-release-checks) pass across the live web
  app, offline release zip, and GitHub Packages container image (`ghcr.io/kanad13/mermaid-slideshow`),
  including confirming the GHCR package is public and linked to the repository.
- A generated `.pptx` is visually verified in Keynote and Google Slides (plus PowerPoint if
  available), and the result is recorded in [TESTING.md](TESTING.md#release-evidence).
- `npm audit` clears dev-tooling advisories in `cross-spawn`, `vitest`, `tinypool`, `glob`, and
  `minimatch` once stability windows allow, and `npm run validate:all` plus `npm run test:docker`
  remain green.

**Next action:** Complete the `v1.7.0` post-release checks in
[DEPLOYMENT.md](DEPLOYMENT.md#post-release-checks) (confirm `ghcr.io/kanad13/mermaid-slideshow` is
public and linked, verify the live web app and offline zip checksum) and manually open a generated
`.pptx` in Keynote and Google Slides.

**Blockers:** Confirming GHCR package visibility and inspecting `.pptx` files in presentation apps
require manual checks.

## Remaining work for this milestone

1. Confirm `v1.7.0` post-release checks (live site, offline zip + checksum, GHCR package visibility
   and pull) and manual `.pptx` inspection in Keynote / Google Slides — the next action.
2. On or after 2026-12-13, update `cross-spawn` to 7.1.2 or later within its major version to clear
   Windows dev-tooling advisories (`eslint` and `@vitest/coverage-v8`).
3. Upgrade Vitest and `@vitest/coverage-v8` from 3 to 5 (`5.1.2` or later) in a dedicated
   maintenance commit to clear dev-tooling advisories in `vitest`, `tinypool`, `glob`, and
   `minimatch`.
