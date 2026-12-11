/**
 * Verifies the start screen's crawler metadata, static files, React legal/privacy dialogs, and
 * build-time Content Security Policy enforcement across production channels.
 */
import { expect, test } from './harness';

test('describes the tool to crawlers before and after JavaScript runs', async ({
  page,
  request,
}) => {
  const response = await request.get('/');
  const html = await response.text();
  // Crawlers that skip JavaScript read the static summary inside #root.
  expect(html).toContain('export it as PDF or PowerPoint');

  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /PowerPoint/
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mermaid-slides.com/'
  );

  const structuredData = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      '{}'
  );
  expect(structuredData).toMatchObject({
    '@type': 'SoftwareApplication',
    name: 'Mermaid Slides',
    isAccessibleForFree: true,
  });

  // React replaced the static summary with the app and advertises export in the start header.
  await expect(
    page.getByRole('button', { name: /load sample/i })
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('banner')).toContainText(/PDF/i);
  await expect(page.getByRole('banner')).toContainText(/PowerPoint/i);
  await expect(
    page.getByRole('banner').getByRole('button', { name: /export/i })
  ).toHaveCount(0);
});

test('serves the preview image and crawler files', async ({ request }) => {
  for (const path of [
    '/og-image.png',
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
});

test('opens Privacy Notice and Legal Notice dialogs and closes them with Escape', async ({
  page,
}) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Privacy Notice' }).click();
  const privacyDialog = page.getByRole('dialog', { name: 'Privacy Notice' });
  await expect(privacyDialog).toBeVisible();
  await expect(privacyDialog).toContainText('We hold no user data');
  await expect(privacyDialog).toContainText('Cloudflare');
  await expect(privacyDialog).toContainText('remote image');
  await page.keyboard.press('Escape');
  await expect(privacyDialog).toHaveCount(0);

  await page.getByRole('button', { name: 'Legal Notice' }).click();
  const legalDialog = page.getByRole('dialog', { name: 'Legal Notice' });
  await expect(legalDialog).toBeVisible();
  await expect(legalDialog).toContainText('Kunal Pathak');
  await expect(legalDialog).toContainText('GitHub Issues');
  await page.keyboard.press('Escape');
  await expect(legalDialog).toHaveCount(0);
});

test('enforces a strict Content Security Policy that blocks inline script execution', async ({
  page,
  cspViolations,
}) => {
  await page.goto('/');

  const cspMeta = page.locator('meta[http-equiv="Content-Security-Policy"]');
  await expect(cspMeta).toHaveCount(1);
  const csp = await cspMeta.getAttribute('content');
  expect(csp).toBeTruthy();
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("frame-src 'none'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("base-uri 'none'");
  expect(csp).toContain("form-action 'none'");

  // Prove the browser actually enforces the policy rather than only checking meta text.
  const result = await page.evaluate(
    () =>
      new Promise<{ executed: boolean; violationDirective: string }>((resolve) => {
        let violationDirective = '';
        const finish = () =>
          resolve({
            executed: '__cspInlineProbe' in window,
            violationDirective,
          });
        const timer = window.setTimeout(finish, 250);
        document.addEventListener(
          'securitypolicyviolation',
          (event) => {
            violationDirective =
              event.effectiveDirective || event.violatedDirective;
            window.clearTimeout(timer);
            finish();
          },
          { once: true }
        );

        const script = document.createElement('script');
        script.textContent = 'window.__cspInlineProbe = true;';
        document.head.appendChild(script);
        script.remove();
      })
  );

  expect(result.executed).toBe(false);
  expect(result.violationDirective).toMatch(/script-src/);
  // Clear the intentional inline-script probe violation before the harness teardown assertion.
  expect(cspViolations.length).toBeGreaterThanOrEqual(1);
  cspViolations.length = 0;
});
