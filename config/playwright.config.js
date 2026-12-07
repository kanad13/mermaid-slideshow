import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));
const WEB_PORT = 4173;
const OFFLINE_PORT = 4174;

// CI installs Playwright's Chromium. Locally, PLAYWRIGHT_CHROMIUM_CHANNEL=chrome reuses an installed
// Google Chrome instead of downloading a browser build.
const channel = process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined;
const desktop = { ...devices['Desktop Chrome'], channel, viewport: { width: 1280, height: 800 } };

export default defineConfig({
  testDir: '../tests/browser',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // An intermittent failure is a defect to investigate, not something to retry into a pass.
  retries: 0,
  reporter: 'list',
  timeout: 60_000,
  projects: [
    { name: 'web', use: { ...desktop, baseURL: `http://127.0.0.1:${WEB_PORT}` } },
    { name: 'offline', use: { ...desktop, baseURL: `http://127.0.0.1:${OFFLINE_PORT}` } },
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
  ],
});
