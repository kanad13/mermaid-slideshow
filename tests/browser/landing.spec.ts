/**
 * The landing page is the app's only page, so search engines, link previews, and AI assistants learn
 * what the tool does from its metadata and crawler files. These checks keep them in every build.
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

  // React replaced the static summary with the app.
  await expect(
    page.getByRole('button', { name: /load sample/i })
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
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
  await expect(privacyDialog).toContainText('Art. 6(1)(f) GDPR');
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
