/**
 * Runs the browser suite against what each channel ships: the web build, the offline package with its
 * Node launcher, and, on request, the Docker image.
 */
import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));
const WEB_PORT = 4173;
const OFFLINE_PORT = 4174;
const DOCKER_PORT = 4175;
const DOCKER_CONTAINER = 'mermaid-slides-test';
// Docker is not available on every machine, so the container project runs only when asked for
// (`npm run test:docker`). Playwright starts every configured web server, whatever project is chosen.
const withDocker = process.env.PLAYWRIGHT_DOCKER === '1';

// CI installs Playwright's Chromium. Locally, PLAYWRIGHT_CHROMIUM_CHANNEL=chrome reuses an installed
// Google Chrome instead of downloading a browser build.
const channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined;
const desktop = {
  ...devices['Desktop Chrome'],
  channel,
  viewport: { width: 1280, height: 800 },
};

export default defineConfig({
  testDir: '../tests/browser',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // An intermittent failure is a defect to investigate, not something to retry into a pass.
  retries: 0,
  reporter: 'list',
  // Playwright may stop `docker run` before it forwards the signal, so teardown removes the container.
  globalTeardown: './playwright-docker-teardown.js',
  timeout: 60_000,
  projects: [
    {
      name: 'web',
      use: { ...desktop, baseURL: `http://127.0.0.1:${WEB_PORT}` },
    },
    {
      name: 'offline',
      use: { ...desktop, baseURL: `http://127.0.0.1:${OFFLINE_PORT}` },
    },
    ...(withDocker
      ? [
          {
            name: 'docker',
            use: { ...desktop, baseURL: `http://127.0.0.1:${DOCKER_PORT}` },
          },
        ]
      : []),
  ],
  // Both servers serve the production outputs, so browser tests exercise what each channel ships.
  webServer: [
    {
      command: `npx vite preview --config config/vite.config.js --host 127.0.0.1 --port ${WEB_PORT} --strictPort`,
      cwd: repositoryRoot,
      env: { BROWSER: 'none' },
      url: `http://127.0.0.1:${WEB_PORT}/`,
      reuseExistingServer: false,
    },
    {
      command: `node offline-package/start-server.js --port ${OFFLINE_PORT} --no-browser`,
      cwd: repositoryRoot,
      url: `http://127.0.0.1:${OFFLINE_PORT}/`,
      reuseExistingServer: false,
    },
    ...(withDocker
      ? [
          {
            // exec hands Playwright's stop signal to `docker run`, which forwards it to the launcher;
            // --rm then removes the container.
            command: `docker rm --force ${DOCKER_CONTAINER} >/dev/null 2>&1; docker build --quiet --tag mermaid-slides:test . && exec docker run --rm --name ${DOCKER_CONTAINER} --publish 127.0.0.1:${DOCKER_PORT}:3000 mermaid-slides:test`,
            cwd: repositoryRoot,
            url: `http://127.0.0.1:${DOCKER_PORT}/`,
            reuseExistingServer: false,
            timeout: 300_000,
          },
        ]
      : []),
  ],
});
