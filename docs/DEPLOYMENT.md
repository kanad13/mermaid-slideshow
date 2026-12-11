# Build and Deployment

Mermaid Slides ships the same application through three channels.

| Channel | Build/output                                 | Published to                                                                                            |
| ------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Web     | `npm run build` → `dist/`                    | GitHub Pages at [mermaid-slides.com](https://mermaid-slides.com/)                                       |
| Offline | `npm run build:offline` → `offline-package/` | Versioned zip in GitHub Releases                                                                        |
| Docker  | Dockerfile plus generated `offline-package/` | `kunalpathak13/mermaid-slides` on Docker Hub and `ghcr.io/kanad13/mermaid-slideshow` on GitHub Packages |

`package.json` owns the application version. A release must build all channels from the same commit
and version.

## Local builds

Use the Node version in `.nvmrc` or a later one allowed by `package.json`, and install from the
lockfile:

```bash
npm ci
npm run build
npm run build:offline
```

The web build uses root-relative assets. The offline build uses relative assets and then copies the
launchers, offline README, and examples into `offline-package/`. It also writes a `package.json` that
marks the Node launcher as CommonJS, so the launcher starts even when the package is extracted below
a folder whose `package.json` declares ES modules.

The Dockerfile copies `offline-package/` into a Python Alpine image and runs the Python launcher as
the unprivileged `nobody` user. Build the offline package first:

```bash
npm run build:offline
docker build -t mermaid-slides:local .
docker run --rm -p 127.0.0.1:3000:3000 mermaid-slides:local
```

Open `http://127.0.0.1:3000`. Inside the container the launcher listens on `0.0.0.0`, because
Docker forwards published ports to the container's own interface; the `127.0.0.1:` prefix keeps the
published port on this computer.

## Validation and publishing workflow

`.github/workflows/deploy.yml` validates every branch push and pull request, including pushes to
`master`:

- **Environment:**
  - The job uses the Node version in `.nvmrc` and installs from the lockfile.
  - The job installs Chromium, Poppler, and actionlint.
- **Checks:**
  - The job runs `npm run validate:all`, then `npm run test:docker`.
  - [TESTING.md](TESTING.md#command-contract) lists what each command covers.
  - A failed run uploads `test-results/` as browser test evidence.
- **Boundary:**
  - Branch and pull-request runs never upload release artifacts or reach a publishing job.

Publishing starts only for a pushed `v*` tag. Before any channel can publish, the workflow checks
that:

- the tag is exactly `v` followed by the version in `package.json`;
- the tagged commit is contained in `origin/master` history;
- the normal validation, both production builds, and the Docker browser test pass.

The publishing jobs then deploy `dist/` to GitHub Pages, create a GitHub release with generated notes
and a checksummed offline zip, and push `latest` plus the package version to Docker Hub and GitHub
Packages. Actions are pinned to immutable commits. Workflow permissions default to read-only; only
the Pages job receives Pages and OIDC write access, only the GitHub release job receives
repository-content write access, and only the Docker job receives package write access.

The workflow requires GitHub Pages configured for GitHub Actions and the `DOCKER_USERNAME` and
`DOCKER_PASSWORD` secrets. GitHub Packages uses the workflow's own `GITHUB_TOKEN`.

## Release operation

Before publication:

1. choose an unused semantic version;
2. update `package.json` and its lockfile together;
3. run the release gate defined in [TESTING.md](TESTING.md#release-evidence);
4. review the complete diff and generated web/offline artifacts;
5. merge the reviewed release commit into `master`;
6. confirm Docker credentials and Pages configuration;
7. obtain explicit approval to publish;
8. create the matching `v<package-version>` tag on that commit and push only that tag.

Pushing the tag is the release operation. A branch push, pull request, or push to `master` only
validates. Never reuse a Git tag or tag an unreviewed commit.

## Post-release checks

After the workflow completes:

- open the live web application and load the shared fixture deck;
- download the offline zip, verify its checksum, extract it, and test both Python and Node launchers;
- pull the versioned Docker tag from both registries and confirm the application is served;
- after the first GitHub Packages push, confirm the package is public and linked to the repository
  in its package settings;
- confirm the deployed web build, versioned offline zip and checksum, and Docker Hub and GitHub
  Packages image tags match the released version;
- record any channel or platform not checked.

## Offline and container safety

The bundled launchers are convenience static-file servers, not public web servers. They listen on
`127.0.0.1` unless `--host` says otherwise, and the Docker image runs as a non-root user.
[`public/offline-template/README.md`](../public/offline-template/README.md) documents the precautions
for users, and [ADR-070](DECISIONS.md#adr-070---serve-offline-launchers-on-loopback-only) records why.
