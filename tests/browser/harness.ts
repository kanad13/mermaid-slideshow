/**
 * Shared browser-test setup: loads the canonical fixture deck through the real file input, blocks
 * every request that leaves the test server, and delays only the explicit delayed-image fixture.
 */
import { test as base, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const FIXTURE_DECK = fileURLToPath(
  new URL('../fixtures/shared-deck.md', import.meta.url)
);
export const FIXTURE_SLIDE_COUNT = 23;
/** Slide titles in deck order; every fixture slide has its own top-level heading. */
export const FIXTURE_TITLES = readFileSync(FIXTURE_DECK, 'utf8')
  .split('\n')
  .filter((line) => line.startsWith('# '))
  .map((line) => line.slice(2).trim());
export const FIXTURE_DELAY_MS = 250;

interface Harness {
  /** URLs the page tried to fetch outside the test server; each was aborted. */
  externalRequests: string[];
  /** Uncaught page errors; every test asserts this stays empty. */
  pageErrors: string[];
  /** Unexpected Content Security Policy violations; tests may pop intentional probes. */
  cspViolations: string[];
}

export const test = base.extend<Harness>({
  externalRequests: [
    async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
    const external: string[] = [];

    await page.context().route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (
        url.origin !== origin &&
        url.protocol !== 'data:' &&
        url.protocol !== 'blob:'
      ) {
        external.push(url.href);
        await route.abort('blockedbyclient');
        return;
      }
      if (
        url.pathname === '/test-fixtures/delayed-image.svg' &&
        url.searchParams.has('delay')
      ) {
        await new Promise((resolve) => setTimeout(resolve, FIXTURE_DELAY_MS));
        // The query only marks the request for delay; the static servers serve the bare file.
        url.search = '';
        await route.continue({ url: url.href });
        return;
      }
      await route.continue();
    });

    await use(external);
    },
    { auto: true },
  ],

  pageErrors: [
    async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use(errors);
    expect(errors, 'uncaught page errors').toEqual([]);
    },
    { auto: true },
  ],

  cspViolations: [
    async ({ page }, use) => {
    const violations: string[] = [];
    await page.exposeFunction('__recordCspViolation', (directive: string) => {
      violations.push(directive);
    });
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        const record = (
          window as unknown as { __recordCspViolation?: (_directive: string) => void }
        ).__recordCspViolation;
        record?.(event.effectiveDirective || event.violatedDirective);
      });
    });
    await use(violations);
    expect(violations, 'unexpected CSP violations').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const loadMarkdownFile = async (page: Page, path: string) => {
  await page.goto('/');
  await page.locator('#fileInput').setInputFiles(path);
  await page.getByRole('button', { name: 'Start Presentation' }).click();
};

export const loadMarkdownText = async (page: Page, markdown: string) => {
  await page.goto('/');
  await page.getByRole('textbox').fill(markdown);
  await page.getByRole('button', { name: 'Start Presentation' }).click();
};

/** Waits until no slide inside `scope` is still loading. */
export const waitForSlidesToSettle = async (page: Page, scope = 'body') => {
  await expect(
    page.locator(`${scope} [data-slide-state="loading"]`)
  ).toHaveCount(0, {
    timeout: 30_000,
  });
};
