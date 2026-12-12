# Mermaid Slides: Agent Guide

## Where Things Live

| Path | Role |
| :--- | :--- |
| [README.md](README.md) | Product overview, Markdown format, quick start, and public privacy summary. |
| [content/guides/](content/guides/) | Single-source Markdown workflow guides compiled into `/guides/` static HTML, `sitemap.xml`, and `llms.txt`. |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Local setup, architecture, verification commands, build channels, and release process. |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Baseline project context and active architectural decisions (`ADR-010`..`ADR-100`). |
| [CHANGELOG.md](CHANGELOG.md) | User-visible release history. |
| [offline-template/README.md](offline-template/README.md) | Extracted offline-package usage and security notes. |

## Working Agreements

- **Read before changing:** Check `git status --short --branch`, recent commits, and relevant sections of [docs/DECISIONS.md](docs/DECISIONS.md) before proposing or implementing architectural, legal, security, or rendering changes.
- **Keep concerns complete:** Update production code, behavioral tests, and owning documentation in the same change. Delete replaced code, assets, exports, comments, and references instead of keeping compatibility leftovers.
- **Living present-tense docs:** Describe only current state in docs and ADRs. Keep one canonical home per fact and link to it with relative paths. Record user-visible changes under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
- **Security and privacy invariants:** Keep Markdown-derived values rendered only through React text/attributes or strict Mermaid (`securityLevel: 'strict'`), preserve the zero-storage and build-time CSP invariants, and never overstate hosting/remote-image privacy claims (see [docs/DECISIONS.md](docs/DECISIONS.md)).
- **External mutations require authorization:** Do not push, merge, tag, release, publish, or delete remote refs without explicit user approval.

## Verification

Run the canonical suite before completing any change (see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#verification) for prerequisites and focused commands):

```bash
npm run validate:all
```

When changes affect `Dockerfile`, `offline-template/`, or `scripts/prepare-offline-package.cjs`, also run `npm run test:docker` if Docker is available, and report any unchecked channel explicitly.
