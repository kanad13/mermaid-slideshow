# Contributing and Code Standards

## Setup

Use the Node version in `.nvmrc` or a later one allowed by `package.json`.

```bash
git clone https://github.com/kanad13/mermaid-slideshow.git
cd mermaid-slideshow
npm ci
npm run dev
```

Before editing, read the next action in [WORKPLAN.md](WORKPLAN.md) and select the required evidence in
[TESTING.md](TESTING.md).

## Architecture

**Diagram: Every output renders diagrams through one shared Mermaid renderer**

```mermaid
---
title: "Rendering paths"
---
flowchart LR
    classDef default fill:#64748B1F,stroke:#64748B,stroke-width:1.5px;
    classDef c1 fill:#2563EB24,stroke:#3B82F6,stroke-width:2px;
    classDef c2 fill:#7C3AED24,stroke:#8B5CF6,stroke-width:1.5px;
    classDef c3 fill:#05966924,stroke:#10B981,stroke-width:1.5px;
    Parser["mermaidParser.ts<br/>━━━<br/>Markdown to slides"] -->|"slides"| Slide["SlideContent.tsx"]
    Renderer["mermaidRenderer.ts<br/>━━━<br/>strict Mermaid"] -->|"SVG"| Slide
    Renderer -->|"SVG with text labels"| Pptx["pptxExport.ts<br/>━━━<br/>PowerPoint file"]
    Slide -->|"screen"| Viewer["DiagramViewer.tsx<br/>━━━<br/>current slide"]
    Slide -->|"thumbnail"| Grid["GridView.tsx<br/>━━━<br/>all thumbnails"]
    Slide -->|"print"| Print["PrintDeck.tsx<br/>━━━<br/>PDF pages"]
    class Parser c1
    class Renderer,Slide c2
    class Viewer,Grid,Print,Pptx c3
```

- `src/App.tsx` owns top-level editor/viewer mode.
- `src/components/` contains React UI. `Slide/SlideContent.tsx` renders one slide body for the
  viewer, the grid, and the print deck; `Export/PrintDeck.tsx` is the PDF print tree.
- `src/hooks/` contains reusable state and effects.
- `src/utils/` contains parsing, the shared Mermaid renderer (`mermaidRenderer.ts`), and the
  PowerPoint builder (`pptxExport.ts`).
- `src/styles/` contains shared and print styles.
- `public/` contains assets copied into web and offline builds.
- `scripts/` contains build preparation and repository validators.
- `config/` contains TypeScript, Vite, Tailwind, PostCSS, ESLint, Playwright, and Knip
  configuration.

`dist/`, `offline-package/`, test reports, screenshots, and generated PDFs are disposable outputs, not
source files.

## Design and TypeScript

- Implement the smallest design that satisfies a current requirement.
- Keep components focused. A large component is a review signal; split by responsibility, not by an
  arbitrary line count.
- Put reusable stateful behavior in hooks and pure transformations in utilities.
- Keep props, hook returns, exports, and configuration surfaces as narrow as current callers need.
- Do not add speculative abstractions, compatibility layers, caches, or extension points.
- Keep every TypeScript source and test file under strict TypeScript.
- Narrow `unknown` at boundaries; do not use `any` to bypass a design problem.
- Remove a replaced implementation rather than retaining parallel paths.

## React, DOM, and CSS

- Use functional components and hooks.
- Clean up timers, listeners, pending work, and temporary DOM nodes in effects.
- Cancel or ignore stale results in async effects.
- Prefer observable events and state to timing guesses.
- Render user-controlled values through React text/attributes or explicit DOM properties, never by
  interpolating them into markup strings.
- Mermaid-produced SVG is the only markup allowed in a Mermaid render container.
- Make new or changed controls keyboard-operable and labeled, and expose their state.
- Prefer layout constraints to pixel arithmetic based on assumed viewport or header sizes.
- Handle flex shrinking explicitly with `min-width: 0` or `min-height: 0` when required.

## Errors, names, and comments

- Keep a failed slide from stopping the remaining slides from rendering, printing, or exporting.
- Show useful, bounded error states without exposing raw markup.
- Do not swallow unexpected errors to keep execution or tests green.
- Names describe what code does. Comments explain a non-obvious reason, invariant, browser behavior,
  or trade-off.
- Do not narrate syntax or preserve development history in code comments.
- Update or remove comments when their underlying behavior changes.
- Avoid claims such as “always”, “exact”, or “cannot fail” unless an enforced and tested invariant is
  named.

## Dependencies and automation

- Add a dependency only for a concrete capability that is costly or unreliable to maintain locally.
- Load a large dependency that only one feature uses with a dynamic `import()`, so the viewer does not
  download it.
- Choose stable releases at least 14 days old (30 days for a new major version), so early regressions
  and yanked releases surface before adoption.
- Major upgrades require a security, support-lifecycle, or product-capability reason.
- Versions live only in `package.json`, `package-lock.json`, and `.nvmrc`; documents name those files
  instead of repeating numbers.
- Use the lockfile and `npm ci` in automation.
- Pin CI actions to commit SHAs and keep the release tag in a comment.
- Audit, test, and build the web, offline, and Docker artifacts after dependency changes.
- Remove a dependency in the same change that removes its last use.

## Documentation model

Each topic has one owner. Other files link to the owner instead of restating it.

| Topic                                                                        | Owner                               |
| ---------------------------------------------------------------------------- | ----------------------------------- |
| Product, features, quick start, public privacy summary, support              | `README.md`                         |
| AI-agent start, approval, closure, and handoff protocol                      | `AGENTS.md`                         |
| Active milestone, acceptance checks, next action, and backlog                | `docs/WORKPLAN.md`                  |
| Project constraints, decisions, rejected approaches, and ideas not built     | `docs/DECISIONS.md`                 |
| User-visible changes per release                                             | `CHANGELOG.md`                      |
| Setup, architecture, code, comments, dependencies, documentation governance  | `docs/CONTRIBUTING.md`              |
| Test tools, change-to-test mapping, commands, fixtures, and gates            | `docs/TESTING.md`                   |
| Build channels, current workflow, release operation, and post-release checks | `docs/DEPLOYMENT.md`                |
| Extracted offline-package usage and safety                                   | `public/offline-template/README.md` |
| Optional prior code snippets                                                 | `docs/IMPLEMENTATION_REFERENCE.md`  |
| Bug and feature intake fields                                                | `.github/ISSUE_TEMPLATE/*.md`       |

Documentation rules:

- Describe the current product directly. Git history owns historical narrative.
- Update code and its owning documentation in the same commit.
- Do not duplicate command lists, version requirements, workflow mechanics, roadmap status, or
  privacy claims when a link to the owner supplies the needed context. A distribution-specific file
  may state the minimum subset required to operate that distribution safely.
- Link to the owning document when context is needed elsewhere.
- Avoid volatile counts of tests, hooks, components, checks, or files.
- Make every local link and heading anchor resolve.
- Every Markdown document is reachable from an owning document, exposed by GitHub as an issue entry
  point, or explicitly marked with `<!-- documentation-integrity: optional -->` as internal
  reference material.
- Document only npm commands that exist in `package.json`.
- Delete obsolete docs, examples, comments, commands, and references with the change that replaces
  them.
- Add a `CHANGELOG.md` entry under `Unreleased` for each user-visible change.
- Record a rejected or deferred idea in `docs/DECISIONS.md` so it is not re-proposed without new
  evidence.

## Preventing orphans and drift

- Use `rg` before and after renaming or deleting a symbol, file, command, heading, or feature.
- Run the documentation validator after documentation, command, or path changes.
- Run Knip (`npm run test:dead-code`) for unused files, exports, dependencies, and unresolved imports.
- Configure real dynamic entry points explicitly; do not silence broad unused-code patterns.
- Keep sync-conflict copies (such as `file 2.ts`) out of the repository; `npm run test:hygiene`
  rejects them.
- A replacement is incomplete while the replaced code or documentation remains reachable.

## Commits

- Work on a non-default branch.
- Keep one concern per commit and avoid unrelated cleanup.
- Follow the verification gate in [TESTING.md](TESTING.md#change-verification-gate).
- Use a concise Conventional Commit prefix such as `feat:`, `fix:`, `test:`, `docs:`, or `build:`.
- Record any platform or distribution channel not checked.
