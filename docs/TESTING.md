# Testing Strategy

Every change needs evidence capable of failing when that change is wrong. Test count and aggregate
coverage are supporting signals, not substitutes for behavioral assertions.

## Current test boundary

The repository runs three test layers and a set of static and repository checks:

| Layer                 | Tools                                                                         | What it proves                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Unit and component    | Vitest, React Testing Library, jsdom, V8 coverage                             | Parsing, hooks, React state, OS theme selection and render serialization, error cards, export menu and print-readiness logic, with Mermaid mocked |
| Browser               | Playwright Chromium against `dist/`, `offline-package/`, and the Docker image | Real Mermaid rendering, layout, navigation, image states, native OS light/dark theme (including landing `<picture>` previews), landing navigation/demo/FAQ/metadata sync, hostile input, CSP enforcement, network isolation, and light PDF and PowerPoint files |
| Offline server        | `node:test` with the real Node and Python launchers                           | Serving, script types, query handling, path containment, and the loopback-only default over HTTP                     |
| Static and repository | TypeScript, ESLint, Knip, actionlint, contract tests, documentation validator | Types, unused code, workflow safety, command and fixture contracts, documentation links                              |

The unit setup mocks Mermaid and returns a trivial SVG, so only the browser layer proves rendering,
real layout, CSP enforcement, print output, and downloads. Windows launcher, Firefox, and WebKit CI
jobs are deferred in [DECISIONS.md](DECISIONS.md#ideas-not-built).

## Evidence by change type

| Change                                | Required evidence                                                                                     |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Parser, utility, or hook logic        | Focused Vitest test                                                                                   |
| React state or interaction            | React Testing Library test using visible roles, labels, and outcomes                                  |
| Successful Mermaid rendering          | Playwright with the real Mermaid library                                                              |
| Layout, grid, auto-hide, or theme     | Playwright structural and computed-style assertions (light and `colorScheme: 'dark'`) and a targeted screenshot when needed |
| CSP, injection, or untrusted Markdown | Playwright against a production build with hostile input                                              |
| Offline server                        | Start the real server and send normal and hostile HTTP requests                                       |
| Workflow or release configuration     | Repository invariant test and actionlint                                                              |
| Docker runtime                        | `npm run test:docker`: build the image and run the browser suite against the container                |
| Dependency update                     | Clean install, audit, static checks, unit/browser tests, and both builds                              |
| Documentation-only change             | Documentation structure, link, anchor, command, and orphan checks                                     |
| Rename, deletion, or refactor         | Behavior tests, `rg`, Knip, and affected builds                                                       |
| PDF output                            | Generate the PDF from the print tree; check page count, size, order, text, rendered pages, and bounds |
| PowerPoint output                     | Download the `.pptx`; check slide count, order, text, error notes, and embedded pictures              |

A change matching several rows requires all corresponding evidence.

## Test-first behavior

For a bug or feature:

1. Write the smallest test expressing the required outcome.
2. Run it against the current implementation and observe the expected failure.
3. Implement the behavior.
4. Run the focused test and applicable gate.
5. Record the failing and passing commands in the commit message.

A behavior-preserving refactor starts with tests covering the behavior being preserved. If those tests
do not exist, add them first; a refactor does not need an artificial failure after coverage exists.

When validating an implementation inspired by prior code, reverse only the production change in a
disposable worktree while retaining its test. Do not destructively mutate the working branch.

## Shared fixture deck

[`tests/fixtures/shared-deck.md`](../tests/fixtures/shared-deck.md) is the canonical deterministic
deck for browser, visual, PDF, offline, and Docker tests. Its bundled images live under
`public/test-fixtures/`, so production web and offline builds serve the same local assets. It covers:

- flowchart, sequence, ER, class, state, Gantt, pie, and git graph diagrams;
- tall, wide, tiny, large, empty, and malformed input;
- two identical sequence diagrams;
- normal, already-cached, delayed, and broken images;
- long titles, long error source, and hostile Markdown strings.

Tests may select relevant slides, but a visual or renderer change runs the complete deck before merge.
The normal and already-cached cases repeat one source URL. The delayed case uses the bundled asset
with `?delay=250`; browser tests delay that explicit local request. The broken case names an
intentionally absent local file. External network requests are blocked during tests, and only these
explicit local fixture routes may be intercepted.

`npm run test:fixtures` enforces this contract independently of browser tooling, including the
required syntax families, dimensions, duplicate source, local paths, absent broken target, and
literal hostile values.

## Browser and export tests

`npm run test:browser` runs the specs in `tests/browser/` with
[`config/playwright.config.js`](../config/playwright.config.js). Run `npm run build:all` first: the
`web` project serves `dist/` with `vite preview`, and the `offline` project serves
`offline-package/` with its own Node launcher.

`npm run test:docker` rebuilds `offline-package/`, builds the Docker image, publishes it on
`127.0.0.1:4175`, and runs the `docker` project, which uses the same specs. It needs a running Docker
daemon, so `validate:all` leaves it out; CI runs it after `validate:all`.

Prerequisites:

- **Chromium:** run `npx playwright install chromium` once. To reuse an installed Google Chrome
  instead, set `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome`.
- **Poppler:** `pdfinfo`, `pdftotext`, and `pdftoppm` inspect generated PDFs. Install `poppler` with
  Homebrew or `poppler-utils` with apt.
- **unzip:** inspects generated PowerPoint files; macOS and Linux include it.

The harness in [`tests/browser/harness.ts`](../tests/browser/harness.ts) loads decks through the real
file input, aborts every request that leaves the serving origin, records page errors and unexpected
CSP `securitypolicyviolation` events, and fails any test that raised one. Export tests stub `window.print` to record how many slides were still loading
when printing started, then generate the PDF with Chromium's print engine.

Each browser assertion fails when the behavior it protects breaks. Loose Mermaid security,
string-built image markup, printing before slides settle, dark-mode styles leaking into PDF or
PowerPoint exports, author frontmatter overrides lost to dark mode, and HTML labels in PowerPoint
pictures each make a test fail.

## Browser and visual policy

- **Browsers:**
  - Chromium runs the browser suite on every push and pull request.
  - Firefox and WebKit are not configured; add them as release smoke projects before relying on them.
- **Viewport:**
  - Tests use a fixed `1280×800` desktop viewport.
- **Assertions:**
  - Prefer semantic and geometric assertions to screenshots.
  - The suite has no screenshot baselines.
  - Create any future baseline in the pinned CI environment, and review every change to it; never
    update a baseline only to make CI pass.

## Coverage policy

- **Scope:**
  - `test:coverage` includes every runtime TypeScript source file, including untested files.
  - Tests, test setup, declarations, and type-only modules are excluded, because they are not
    production runtime behavior.
- **Thresholds:**
  - [`config/vite.config.js`](../config/vite.config.js) holds the enforced global thresholds, and
    `tests/coverage-config.mjs` keeps them from dropping silently.
  - Thresholds stay level or rise; lowering one requires an explicit reason in the commit.
- **Direct tests:**
  - Test new behavior directly, even when aggregate coverage passes.
  - Keep browser-only behavior in browser tests instead of distorting it for unit coverage.

## Command contract

These commands exist in `package.json`:

```text
npm run typecheck          strict TypeScript
npm run lint               ESLint with zero warnings allowed
npm run test:unit          Vitest once
npm run test:coverage      Vitest once with enforced V8 thresholds
npm run test:commands      package-script contracts
npm run test:fixtures      shared-deck and bundled-asset contracts
npm run test:hygiene       no sync-conflict copies such as `file 2.ts`
npm run test:server        offline Node and Python launchers over real HTTP
npm run test:browser       Playwright against both production builds (build first)
npm run test:docker        Playwright against the Docker image (needs Docker)
npm run test:dead-code     Knip file, export, dependency, and import checks
npm run test:docs          documentation integrity
npm run test:workflows     workflow invariants and actionlint
npm run build:all          web and offline builds
npm run validate:compatibility offline-package portability and offline asset checks
npm run validate:all       every configured check, both builds, then browser tests
```

`validate:all` runs every configured local gate and creates generated artifacts before validating
them. It works after `npm ci` once Chromium and Poppler are installed.

`test:workflows` requires actionlint on `PATH`; CI installs the version pinned in the workflow. Use
the actionlint installation method for the local platform before running the command.

## Change verification gate

Before presenting a completed concern:

1. Run the focused test and every layer required by the evidence table.
2. Run the fastest applicable aggregate gate.
3. Run `git diff --check` and inspect the complete diff.
4. Search for stale references after renames, deletions, command changes, or documentation moves.
5. Run documentation and unused-code validation when available.
6. Build and exercise each affected distribution channel.
7. Record skipped platforms, browsers, artifacts, or manual checks.

After user approval and before another concern begins, re-run checks invalidated by later edits and
confirm the accepted concern is committed with a clean tree.

## Release evidence

Before creating a version tag:

1. Run `npm run validate:all` and `npm run test:docker` on the Node version in `.nvmrc`.
2. Run `npm audit --omit=dev`, and confirm it lists only the items accepted in
   [DECISIONS.md](DECISIONS.md#ideas-not-built).
3. Review the complete release diff independently.
4. Open a generated `.pptx` in PowerPoint, Keynote, and Google Slides, and record the result.
5. Start the offline package on Windows by hand, and open a deck in Firefox and Safari, because
   automated CI covers Chromium on Linux.

After publication, open the live app, verify the release checksum and extracted offline package, and
pull and run the versioned Docker image. Record any channel not checked.
