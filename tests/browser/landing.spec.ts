/**
 * Verifies the start screen's crawler metadata, static assets, OG image dimensions, JSON-LD/FAQ
 * parity, in-page navigation, light-mode showcase previews, one-click demo round-trip, React
 * legal/privacy dialogs, and build-time Content Security Policy enforcement across channels.
 */
import { expect, test, waitForSlidesToSettle } from './harness';

test('describes the tool to crawlers before and after JavaScript runs and keeps FAQ JSON-LD in sync', async ({
  page,
  request,
}) => {
  const response = await request.get('/');
  const html = await response.text();
  // Crawlers that skip JavaScript read the static summary inside #root.
  expect(html).toContain('present full-screen');
  expect(html).toContain('export to PDF or PowerPoint');

  await page.goto('/');
  await expect(page).toHaveTitle(/Mermaid Presentations/i);
  await expect(page.locator('meta[name="keywords"]')).toHaveCount(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /presentations.*PowerPoint/i
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mermaid-slides.com/'
  );
  await expect(
    page.locator('meta[name="theme-color"][media="(prefers-color-scheme: light)"]')
  ).toHaveAttribute('content', '#f8fafc');
  await expect(
    page.locator('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]')
  ).toHaveAttribute('content', '#020617');

  const structuredData = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      '{}'
  );
  const graph = Array.isArray(structuredData['@graph'])
    ? structuredData['@graph']
    : [structuredData];

  const appNode = graph.find((node) => node['@type'] === 'SoftwareApplication');
  const faqNode = graph.find((node) => node['@type'] === 'FAQPage');
  expect(appNode).toMatchObject({
    '@type': 'SoftwareApplication',
    name: 'Mermaid Slides',
    isAccessibleForFree: true,
  });
  expect(appNode.alternateName).toContain('Mermaid Presentations');
  expect(faqNode).toBeTruthy();

  // Keep FAQPage structured data in exact 1:1 parity with the rendered FAQ summaries.
  const jsonLdQuestions = (faqNode.mainEntity as Array<{ name: string }>).map(
    (item) => item.name
  );
  const renderedQuestions = await page
    .locator('#faq details summary')
    .allTextContents();
  expect(renderedQuestions.map((text) => text.trim())).toEqual(jsonLdQuestions);

  // React replaced the static summary with the app and advertises export in the start header.
  await expect(
    page.getByRole('button', { name: /try demo/i })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /load sample/i })).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('banner')).toContainText(/PDF/i);
  await expect(page.getByRole('banner')).toContainText(/PowerPoint/i);
  await expect(
    page.getByRole('banner').getByRole('button')
  ).toHaveCount(0);
});

test('serves preview images, crawler files, and an OG card matching its declared dimensions', async ({
  page,
  request,
}) => {
  for (const path of [
    '/og-image.png',
    '/previews/viewer-light.png',
    '/previews/viewer-dark.png',
    '/previews/grid-light.png',
    '/previews/grid-dark.png',
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');

  await page.goto('/');
  const declaredWidth = Number(
    await page.locator('meta[property="og:image:width"]').getAttribute('content')
  );
  const declaredHeight = Number(
    await page.locator('meta[property="og:image:height"]').getAttribute('content')
  );
  const ogBytes = await (await request.get('/og-image.png')).body();
  const actual = await page.evaluate(async (base64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${base64}`;
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  }, ogBytes.toString('base64'));
  expect(actual).toEqual({ width: declaredWidth, height: declaredHeight });
});

test('resolves primary nav anchors, decodes light preview images, and toggles FAQ disclosures', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/');

  // Every in-page anchor in the primary navigation must target an existing section id.
  const navHrefs = await page
    .locator('nav[aria-label="Primary"] a[href^="#"]')
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') ?? '')
    );
  expect(navHrefs).toEqual(['#features', '#run-offline', '#faq']);
  for (const href of navHrefs) {
    const targetId = href.slice(1);
    await expect(page.locator(`#${targetId}`), href).toHaveCount(1);
  }

  // Scroll to the showcase so lazy-loaded <picture> images decode, and verify light assets load.
  await page.locator('#showcase').scrollIntoViewIfNeeded();
  const viewerPreview = page.getByAltText(/full-screen viewer/i);
  const gridPreview = page.getByAltText(/grid overview/i);
  await expect
    .poll(() =>
      viewerPreview.evaluate((img: HTMLImageElement) => ({
        width: img.naturalWidth,
        src: img.currentSrc,
      }))
    )
    .toEqual({ width: 1280, src: expect.stringMatching(/previews\/viewer-light\.png$/) });
  await expect
    .poll(() =>
      gridPreview.evaluate((img: HTMLImageElement) => ({
        width: img.naturalWidth,
        src: img.currentSrc,
      }))
    )
    .toEqual({ width: 1280, src: expect.stringMatching(/previews\/grid-light\.png$/) });

  // FAQ disclosures start collapsed and reveal their answer when clicked.
  const firstFaq = page.locator('#faq details').first();
  await firstFaq.scrollIntoViewIfNeeded();
  // The primary navigation bar remains pinned at the top of the viewport after scrolling to #faq.
  const navBox = await page.locator('nav[aria-label="Primary"]').boundingBox();
  expect(navBox).toBeTruthy();
  expect(navBox!.y).toBeGreaterThanOrEqual(0);
  expect(navBox!.y).toBeLessThan(60);

  await expect(firstFaq).not.toHaveAttribute('open', '');
  await firstFaq.locator('summary').click();
  await expect(firstFaq).toHaveAttribute('open', '');
  await expect(firstFaq.locator('p')).toBeVisible();

  // Unified Features section presents six non-overlapping cards in one place.
  await expect(page.locator('#features article')).toHaveCount(6);

  // Landing page stays free of internal implementation jargon and competitor comparisons.
  const visibleLandingText = (await page.locator('main').innerText()) ?? '';
  expect(visibleLandingText).not.toMatch(
    /\b16:9\b|\bELK\b|127\.0\.0\.1|\bstrict CSP\b|\bYAML frontmatter\b|\bnon-root\b|Mermaid Chart|\bMarp\b|\bSlidev\b/i
  );

  // Offline channels omit clipped CLI snippets and stay separate from the three VS Code extensions.
  await expect(page.locator('#run-offline pre')).toHaveCount(0);
  await expect(page.locator('#vscode-extensions article')).toHaveCount(3);

  // Author card and footer link to kunal-pathak.com in a new tab with zero external load requests.
  const authorSection = page.locator('#author');
  await expect(authorSection).toBeVisible();
  await expect(authorSection.getByRole('link', { name: /kunal-pathak\.com/i })).toHaveAttribute(
    'target',
    '_blank'
  );
  await expect(page.locator('#legal').getByRole('link', { name: 'Kunal Pathak' })).toHaveAttribute(
    'href',
    'https://www.kunal-pathak.com/'
  );

  expect(externalRequests).toEqual([]);
});

test('launches the 6-slide demo in one click and returns to editable sample Markdown on Escape', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /try demo/i }).click();
  await expect(page.getByRole('button', { name: 'Export PDF / PPTX' })).toBeVisible();
  await waitForSlidesToSettle(page);

  await page.getByRole('button', { name: /grid/i }).click();
  await waitForSlidesToSettle(page);
  await expect(page.locator('[data-slide-state]')).toHaveCount(6);
  await expect(page.locator('[data-slide-state="error"]')).toHaveCount(0);

  await page.keyboard.press('Escape');
  await expect(page.getByText('6 slides ready')).toBeVisible();
  await expect(page.getByRole('textbox')).not.toHaveValue('');
  expect(externalRequests).toEqual([]);
});

test('opens landing-page guide links in a new tab without discarding unsaved editor Markdown', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/');

  const unsavedMarkdown = '# Unsaved draft\n\n```mermaid\nflowchart LR\n  A --> B\n```\n';
  await page.getByRole('textbox').fill(unsavedMarkdown);
  await expect(page.getByText('1 slide ready')).toBeVisible();

  const guideLinks = page.locator('a[href*="guides/"]');
  const guideCount = await guideLinks.count();
  expect(guideCount).toBeGreaterThanOrEqual(10);
  for (let i = 0; i < guideCount; i++) {
    await expect(guideLinks.nth(i)).toHaveAttribute('target', '_blank');
    await expect(guideLinks.nth(i)).toHaveAttribute('rel', 'noopener noreferrer');
  }

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: /offline zip guide/i }).click();
  const popup = await popupPromise;
  await popup.waitForLoadState('domcontentloaded');
  expect(popup.url()).toContain('guides/offline-and-docker/#option-1-offline-zip-package');
  await expect(popup.locator('#option-1-offline-zip-package')).toBeVisible();
  await popup.close();

  // Returning to the original tab preserves the unsaved in-memory Markdown intact.
  await expect(page.getByRole('textbox')).toHaveValue(unsavedMarkdown);
  await expect(page.getByText('1 slide ready')).toBeVisible();
  expect(externalRequests).toEqual([]);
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
  await expect(privacyDialog).not.toContainText('GitHub Pages');
  await expect(privacyDialog).toContainText('remote image');
  await page.keyboard.press('Escape');
  await expect(privacyDialog).toHaveCount(0);

  await page.getByRole('button', { name: 'Legal Notice' }).click();
  const legalDialog = page.getByRole('dialog', { name: 'Legal Notice' });
  await expect(legalDialog).toBeVisible();
  await expect(legalDialog).toContainText('Kunal Pathak');
  await expect(legalDialog).toContainText('GitHub Issues');
  const licensesLink = legalDialog.getByRole('link', { name: 'THIRD-PARTY-LICENSES.txt' });
  await expect(licensesLink).toBeVisible();
  const licensesHref = await licensesLink.getAttribute('href');
  expect(licensesHref).toBe('THIRD-PARTY-LICENSES.txt');

  const licensesResponse = await page.request.get(new URL(licensesHref!, page.url()).toString());
  expect(licensesResponse.status()).toBe(200);
  const licensesBody = await licensesResponse.text();
  expect(licensesBody).toContain('Mermaid Slides — Third-Party Open-Source Licenses');
  expect(licensesBody).toContain('Package: mermaid@');
  expect(licensesBody).toContain('Package: elkjs@');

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

  const referrerMeta = page.locator('meta[name="referrer"]');
  await expect(referrerMeta).toHaveCount(1);
  await expect(referrerMeta).toHaveAttribute('content', 'no-referrer');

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
