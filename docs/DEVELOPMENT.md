# Development, Testing, and Releases

## Setup

Use the Node.js version in [`.nvmrc`](../.nvmrc) or any later version allowed by [`package.json`](../package.json).

```bash
git clone https://github.com/kanad13/mermaid-slideshow.git
cd mermaid-slideshow
npm ci
npm run dev
```

## Architecture

Every output path renders Mermaid diagrams through one shared renderer (`src/utils/mermaidRenderer.ts`).

**Diagram: One shared renderer drives every slide view and export**

```mermaid
---
title: "Rendering paths"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Parser["mermaidParser.ts<br/>━━━<br/>Markdown to slides"] -->|"slides"| Slide["SlideContent.tsx<br/>━━━<br/>Slide container"]
    Renderer["mermaidRenderer.ts<br/>━━━<br/>strict Mermaid"] -->|"SVG"| Slide
    Renderer -->|"SVG with text labels"| Pptx["pptxExport.ts<br/>━━━<br/>PowerPoint file"]
    Slide -->|"screen"| Viewer["DiagramViewer.tsx<br/>━━━<br/>current slide"]
    Slide -->|"thumbnail"| Grid["GridView.tsx<br/>━━━<br/>all thumbnails"]
    Slide -->|"print"| Print["PrintDeck.tsx<br/>━━━<br/>PDF pages"]
    class Parser c1
    class Renderer,Slide c2
    class Viewer,Grid,Print,Pptx c3
```

| Path | Responsibility |
| :--- | :--- |
| `src/App.tsx` | Top-level editor/viewer mode switch and active Markdown state. |
| `src/components/` | React UI (`Editor`, `FileUpload`, `Viewer`, `Settings`, `Slide/SlideContent.tsx`, `Export/PrintDeck.tsx`). |
| `src/hooks/` | Reusable viewer navigation, keyboard shortcuts, auto-hide timer, and file reading hooks. |
| `src/utils/` | Markdown parser, serialized Mermaid renderer, PowerPoint builder, file helper, and sample deck. |
| `src/styles/` | Shared Tailwind entry point and 16:9 `@media print` rules. |
| `public/` | Static assets copied into both `dist/` and `offline-package/` (including light/dark preview and guide diagram PNGs). |
| `content/guides/` | Source Markdown workflow guides compiled into static zero-JS HTML pages by `scripts/build-guides.mjs`. |
| `offline-template/` | Standalone launchers (`start-server.*`) and offline README copied only into `offline-package/`. |
| `scripts/` | Static guide generator (`build-guides.mjs`), bundled license generator (`third-party-licenses.mjs`), offline package finalizer (`prepare-offline-package.cjs`), and tag validator (`validate-release-tag.cjs`). |
| `config/` | Vite, TypeScript, ESLint, Tailwind, PostCSS, Playwright, and Knip configuration. |
| `tests/` | Playwright browser suite (`tests/browser/`), offline launcher HTTP tests, and CI workflow tests. |

`dist/`, `offline-package/`, `coverage/`, and `test-results/` are disposable build outputs.

## Verification

### Prerequisites for browser, PDF, and workflow checks

- **Chromium:** run `npx playwright install chromium` once, or set `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome` to reuse a local Chrome install.
- **Poppler:** install `poppler` (Homebrew) or `poppler-utils` (apt) so export tests can run `pdfinfo`, `pdftotext`, and `pdftoppm`.
- **`unzip`:** inspects generated `.pptx` archives (preinstalled on macOS and Linux).
- **`actionlint`:** required on `PATH` for `npm run test:workflows`.
- **Docker:** required only for `npm run test:docker`.

### Commands

| Command | What it proves |
| :--- | :--- |
| `npm run typecheck` | Strict TypeScript compilation across `src/` and `tests/`. |
| `npm run lint` | ESLint with zero warnings allowed. |
| `npm run test:unit` | Vitest unit and component tests (jsdom with Mermaid mocked). |
| `npm run test:coverage` | Vitest with V8 coverage thresholds in [`config/vite.config.js`](../config/vite.config.js). |
| `npm run test:server` | Real HTTP requests against the Node and Python offline launchers (MIME types, query strings, path containment, loopback default). |
| `npm run test:dead-code` | Knip check for unused files, exports, dependencies, and imports. |
| `npm run test:workflows` | Release-tag validator behavior, action SHA pinning, `.nvmrc` parity, and `actionlint`. |
| `npm run build:all` | Web (`dist/`) and offline (`offline-package/`) production builds. |
| `npm run test:browser` | Playwright Chromium suite against `dist/` and `offline-package/` (`1280×800`, external requests aborted, zero retries). |
| `npm run test:docker` | Builds the container from `offline-package/` and runs the Playwright suite against it on `127.0.0.1:4175`. |
| `npm run validate:all` | Full local gate: static checks, coverage, offline server, Knip, workflow checks, both builds, and browser tests. |

The unit test setup mocks Mermaid (`src/test/setup.ts`), so real rendering, dark-mode paint, Content Security Policy enforcement, PDF output, and `.pptx` downloads are verified by `npm run test:browser` using [`tests/fixtures/shared-deck.md`](../tests/fixtures/shared-deck.md).

## Distribution Channels and Releases

Mermaid Slides builds one static bundle and ships it through three channels:

| Channel | Local build | Published target |
| :--- | :--- | :--- |
| Web | `npm run build` → `dist/` | Cloudflare Workers Static Assets at [mermaid-slides.com](https://mermaid-slides.com/) |
| Offline | `npm run build:offline` → `offline-package/` | Versioned zip + `.sha256` in GitHub Releases |
| Docker | `npm run build:offline && docker build -t mermaid-slides:local .` | `ghcr.io/kanad13/mermaid-slideshow` on GitHub Packages |

Run the local Docker image bound to loopback only:

```bash
docker run --rm -p 127.0.0.1:3000:3000 mermaid-slides:local
```

### Cloudflare hosting and configuration

- **Worker configuration (`wrangler.jsonc`):** Declares a static-only Worker (`no main`), `workers_dev: false`, `preview_urls: false`, `assets.directory: "./dist"`, `html_handling: "auto-trailing-slash"`, `not_found_handling: "404-page"`, and custom domain `mermaid-slides.com`. See [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/), [Wrangler Configuration](https://developers.cloudflare.com/workers/wrangler/configuration/), and [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
- **Edge headers (`public/_headers`):** Vite copies `_headers` into `dist/_headers` for Cloudflare and `scripts/prepare-offline-package.cjs` strips `_headers` and `.assetsignore` from `offline-package/` so offline zips and Docker never serve them. `/*` sets `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Link`, `Content-Signal`, and `Content-Security-Policy` (including `frame-ancestors 'none'`). `/assets/*` uses `Cache-Control: public, max-age=31536000, immutable` because Vite content-hashes every bundle in `dist/assets/`. See [Static Assets Headers](https://developers.cloudflare.com/workers/static-assets/headers/).
- **Zone posture:** `always_use_https` is `on`, `email_obfuscation` is `off`, and `rocket_loader` is `off` so Cloudflare injects no scripts that violate `script-src 'self'` or `'none'`. `www.mermaid-slides.com` uses a proxied `AAAA 100::` record and a `301` Redirect Rule (`http.host eq "www.mermaid-slides.com"`) to the apex. Anti-spoofing `TXT` records (`v=spf1 -all`, `*._domainkey`, `_dmarc`) and `google-site-verification` stay untouched.
- **CI/CD credentials:** The `deploy-cloudflare` job in [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) deploys via SHA-pinned `cloudflare/wrangler-action` (`v4.1.3`) using repository secrets `CLOUDFLARE_API_TOKEN` (scoped to `Workers Scripts Write`, `Account Settings Read`, and `Workers Routes Write` on `mermaid-slides.com`) and `CLOUDFLARE_ACCOUNT_ID`. This keeps release verification blocking and avoids granting the Cloudflare GitHub App write access to the repository. See [Workers Authorization](https://developers.cloudflare.com/workers/authorization/workers/) and [GitHub Actions Concurrency](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/control-the-concurrency-of-workflows-and-jobs).
- **Verification:** `npm run test:hosting` checks `wrangler.jsonc`, `public/_headers`, `dist/404.html`, and offline non-leakage inside `npm run validate:all`. Run `npm run smoke:site` after each release to verify live edge headers, `/_headers` non-exposure (`404`), `/nonexistent` (`404`), and `www` `301` redirects.

### Release process

[`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) runs `npm run validate:all` and `npm run test:docker` on every push and pull request. Publishing runs only when a `v*` tag is pushed and passes [`scripts/validate-release-tag.cjs`](../scripts/validate-release-tag.cjs) (tag matches `v<package.json version>` and commit is in `origin/main` history).

To cut a release:

1. Update the version in `package.json` and `package-lock.json`, and move entries under a new heading in [`CHANGELOG.md`](../CHANGELOG.md).
2. Run `npm run validate:all` and `npm run test:docker`.
3. Run `npm audit --omit=dev` and verify only accepted advisories remain (see [`DECISIONS.md`](DECISIONS.md#ideas-not-built)).
4. Commit and merge to `main`, then push the matching `v<version>` tag once authorized.
5. After publishing, spot-check the live web app, the downloaded offline zip checksum and launchers, the GHCR container pull, and a generated `.pptx` in Keynote, Google Slides, or PowerPoint.
