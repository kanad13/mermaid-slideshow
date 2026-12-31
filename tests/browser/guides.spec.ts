/**
 * Verifies the `/guides/` hub, all seven static workflow guide pages, their SEO metadata,
 * structured data, strict `script-src 'none'` CSP, adaptive diagrams, link integrity, zero
 * horizontal overflow, auto-generated `sitemap.xml` (with `<lastmod>`) / `llms.txt`, and
 * allowlisted `/#preset=<id>` handoff across web, offline, and Docker channels.
 */
import { expect, test } from './harness';

const GUIDE_SLUGS = [
  'mermaid-to-powerpoint',
  'mermaid-to-pdf',
  'mermaid-presentations',
  'markdown-to-slides',
  'markdown-images-to-slides',
  'mermaid-12-elk-and-frontmatter',
  'offline-and-docker',
] as const;

test('serves the /guides/ hub with all seven guides, strict CSP, and zero overflow', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/guides/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mermaid-slides.com/guides/'
  );
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /script-src 'none'/
  );
  await expect(page.locator('meta[name="referrer"]')).toHaveCount(1);
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
    'content',
    'no-referrer'
  );

  for (const slug of GUIDE_SLUGS) {
    await expect(page.locator(`a[href*="${slug}/"]`).first()).toBeVisible();
  }

  const structuredData = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}'
  );
  const graph = structuredData['@graph'] as Array<{ '@type': string }>;
  expect(graph.some((node) => node['@type'] === 'CollectionPage')).toBe(true);
  expect(graph.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflow).toBe(false);

  const authorFooterLink = page.locator('footer').getByRole('link', { name: 'Kunal Pathak' });
  await expect(authorFooterLink).toHaveAttribute('href', 'https://www.kunal-pathak.com/');
  await expect(authorFooterLink).toHaveAttribute('target', '_blank');
  await expect(authorFooterLink).toHaveAttribute('rel', 'noopener noreferrer');

  const privacyFooterLink = page.getByRole('link', { name: 'Privacy & Legal' });
  await expect(privacyFooterLink).toBeVisible();
  await privacyFooterLink.click();
  await expect(page.locator('#legal')).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test('serves all seven guides with unique SEO metadata, decoded diagrams, valid links, and no overflow', async ({
  page,
  request,
  externalRequests,
}) => {
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();

  for (const slug of GUIDE_SLUGS) {
    const response = await page.goto(`/guides/${slug}/`);
    expect(response?.status(), slug).toBe(200);

    const title = (await page.title()).trim();
    expect(title.length, slug).toBeGreaterThan(20);
    expect(title.length, slug).toBeLessThanOrEqual(65);
    expect(seenTitles.has(title), `duplicate title: ${title}`).toBe(false);
    seenTitles.add(title);

    const description =
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(description.length, slug).toBeGreaterThan(50);
    expect(seenDescriptions.has(description), `duplicate description on ${slug}`).toBe(false);
    seenDescriptions.add(description);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://mermaid-slides.com/guides/${slug}/`
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      'content',
      /script-src 'none'/
    );
    await expect(page.locator('meta[name="referrer"]')).toHaveCount(1);
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
      'content',
      'no-referrer'
    );

    const structuredData = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}'
    );
    const graph = structuredData['@graph'] as Array<{ '@type': string }>;
    expect(graph.some((node) => node['@type'] === 'TechArticle')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);

    // Every guide renders its verified workflow diagram image cleanly.
    const diagramImg = page.locator('figure img').first();
    await diagramImg.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        diagramImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
      )
      .toBe(true);

    // Verify all internal links on the guide page resolve cleanly on the serving channel.
    const internalHrefs = await page.locator('a[href]').evaluateAll((links) =>
      links
        .map((link) => link.getAttribute('href') ?? '')
        .filter((href) => href && !href.startsWith('http') && !href.startsWith('#'))
    );
    const basePageUrl = page.url();
    for (const href of new Set(internalHrefs)) {
      const targetUrl = new URL(href, basePageUrl);
      const linkResp = await request.get(`${targetUrl.pathname}${targetUrl.search}`);
      expect(linkResp.status(), `${slug} -> ${href}`).toBe(200);
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow, `horizontal overflow on ${slug}`).toBe(false);
  }

  expect(externalRequests).toEqual([]);
});

test('loads allowlisted guide presets into the editor and ignores unknown presets', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/guides/mermaid-to-powerpoint/');
  const ctaLink = page.getByRole('link', { name: /try this example in mermaid slides/i });
  await expect(ctaLink).toHaveAttribute('href', /#preset=export$/);
  await ctaLink.click();

  await expect(page.getByText('2 slides ready')).toBeVisible();
  await expect(page.getByRole('button', { name: /start presentation/i })).toBeEnabled();

  await page.goto('/guides/mermaid-presentations/');
  await page.getByRole('link', { name: /try this example in mermaid slides/i }).click();
  await expect(page.getByText('3 slides ready')).toBeVisible();

  // Leave the root document before visiting an unknown hash so the app performs a fresh mount.
  await page.goto('/guides/');
  await page.goto('/#preset=unknown-value');
  await expect(page.getByRole('textbox')).toHaveValue('');
  await expect(page.getByRole('button', { name: /start presentation/i })).toBeDisabled();

  expect(externalRequests).toEqual([]);
});

test('includes /guides/ and every guide in sitemap.xml and llms.txt', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const llms = await (await request.get('/llms.txt')).text();

  expect(sitemap).toContain('https://mermaid-slides.com/');
  expect(sitemap).toContain('https://mermaid-slides.com/guides/');
  expect(sitemap).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  expect(llms).toContain('https://mermaid-slides.com/guides/');

  for (const slug of GUIDE_SLUGS) {
    const canonical = `https://mermaid-slides.com/guides/${slug}/`;
    expect(sitemap, slug).toContain(canonical);
    expect(llms, slug).toContain(canonical);
  }
});
