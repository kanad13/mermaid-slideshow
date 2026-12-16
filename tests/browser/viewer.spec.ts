/**
 * Viewer behavior on the production builds with real Mermaid: rendering and error isolation,
 * navigation, fit, image states, hostile Markdown, network isolation, link sanitization,
 * auto-hide header layout, and Settings/Export popover dismissal.
 */
import {
  FIXTURE_DECK,
  FIXTURE_SLIDE_COUNT,
  FIXTURE_TITLES,
  expect,
  loadMarkdownFile,
  loadMarkdownText,
  test,
  waitForSlidesToSettle,
} from './harness';

const counter = (page: import('@playwright/test').Page) =>
  page.getByText(new RegExp(`^\\d+\\s*of ${FIXTURE_SLIDE_COUNT}$`));

test.describe('fixture deck in the viewer', () => {
  test.beforeEach(async ({ page }) => {
    await loadMarkdownFile(page, FIXTURE_DECK);
  });

  test('renders every valid diagram with real Mermaid and isolates each failure', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /grid/i }).click();
    await waitForSlidesToSettle(page);

    const cards = page.locator('[data-slide-state]');
    await expect(cards).toHaveCount(FIXTURE_SLIDE_COUNT);
    // Empty, malformed, and long-error diagrams plus the missing image fail; nothing else does.
    await expect(page.locator('[data-slide-state="error"]')).toHaveCount(4);
    await expect(page.locator('.slide-svg > svg')).toHaveCount(15);
  });

  test('keeps duplicate sequence diagrams independent', async ({ page }) => {
    await page.getByRole('button', { name: /grid/i }).click();
    await waitForSlidesToSettle(page);

    const duplicates = page
      .getByRole('button')
      .filter({ hasText: /^Duplicate sequence/ })
      .locator('.slide-svg > svg');
    await expect(duplicates).toHaveCount(2);
    const ids = await duplicates.evaluateAll((svgs) =>
      svgs.map((svg) => svg.id)
    );
    expect(new Set(ids).size).toBe(2);
    for (const svg of await duplicates.all()) {
      await expect(svg).toContainText('Render fixture');
      await expect(svg).toContainText('Return SVG');
    }
  });

  test('navigates with buttons, keys, and the grid', async ({ page }) => {
    await expect(counter(page)).toHaveText(`1 of ${FIXTURE_SLIDE_COUNT}`);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Flowchart diagram' })
    ).toBeVisible();
    await expect(page.locator('.slide-svg > svg')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(counter(page)).toHaveText(`2 of ${FIXTURE_SLIDE_COUNT}`);
    await page.keyboard.press('End');
    await expect(counter(page)).toHaveText(
      `${FIXTURE_SLIDE_COUNT} of ${FIXTURE_SLIDE_COUNT}`
    );
    await page.keyboard.press('Home');
    await expect(counter(page)).toHaveText(`1 of ${FIXTURE_SLIDE_COUNT}`);
    await page.getByTitle(/Next slide/).click();
    await expect(counter(page)).toHaveText(`2 of ${FIXTURE_SLIDE_COUNT}`);

    await page.getByRole('button', { name: /grid/i }).click();
    await page
      .getByRole('button')
      .filter({ hasText: /^Pie diagram/ })
      .click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Pie diagram' })
    ).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('button', { name: 'Start Presentation' })
    ).toBeVisible();
  });

  test('fits tall and wide diagrams inside the slide area', async ({
    page,
  }) => {
    for (const title of ['Tall diagram', 'Wide diagram', 'Large diagram']) {
      await page.getByRole('button', { name: /grid/i }).click();
      await page
        .getByRole('button')
        .filter({ hasText: new RegExp(`^${title}`) })
        .click();
      const svg = page.locator('.slide-svg > svg');
      await expect(svg).toBeVisible();
      const box = await svg.boundingBox();
      const viewport = page.viewportSize();
      expect(box && viewport).toBeTruthy();
      if (box && viewport) {
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      }
    }
  });

  test('shows normal, cached, delayed, and broken images in their final states', async ({
    page,
  }) => {
    // Keyboard navigation keeps the grid from prefetching images, so the delay stays observable.
    const titles = FIXTURE_TITLES;
    const open = async (title: string) => {
      await page.keyboard.press('Home');
      for (let step = 0; step < titles.indexOf(title); step += 1) {
        await page.keyboard.press('ArrowRight');
      }
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    };
    const loaded = (alt: string) =>
      expect
        .poll(() =>
          page.getByAltText(alt).evaluate((image: HTMLImageElement) => image.naturalWidth)
        )
        .toBeGreaterThan(0);

    await open('Normal local image');
    await loaded('Normal bundled fixture image');
    await open('Already-cached local image');
    await loaded('Repeated bundled fixture image');

    const delayed = page.waitForResponse(/delayed-image\.svg/);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-slide-state="loading"]')).toBeVisible();
    await delayed;
    await loaded('Delayed bundled fixture image');
    await expect(page.locator('[data-slide-state="ready"]')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('Error loading image')).toBeVisible();
    await expect(page.getByText('/test-fixtures/missing-image.svg')).toBeVisible();
  });

  test('renders hostile titles and alt text as inert text', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /grid/i }).click();
    await waitForSlidesToSettle(page);
    await page
      .getByRole('button')
      .filter({ hasText: /^Hostile title/ })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      '<script data-fixture="title">window.fixtureAttack=true</script>'
    );
    await page.keyboard.press('ArrowRight');
    await expect(page.getByAltText(/onerror="window\.fixtureAttack=true"/)).toBeVisible();

    expect(await page.evaluate(() => 'fixtureAttack' in window)).toBe(false);
  });

  test('makes no request outside the serving origin', async ({
    page,
    externalRequests,
  }) => {
    await page.getByRole('button', { name: /grid/i }).click();
    await waitForSlidesToSettle(page);
    expect(externalRequests).toEqual([]);
  });
});

test('blocks a remote image and reports it as a broken slide', async ({
  page,
  externalRequests,
}) => {
  const remoteReferers: Array<string | undefined> = [];
  page.on('request', (request) => {
    if (request.url() === 'https://example.invalid/remote.png') {
      remoteReferers.push(request.headers()['referer']);
    }
  });

  await loadMarkdownText(
    page,
    '# Remote\n\n![Remote](https://example.invalid/remote.png)\n'
  );

  await expect(page.getByText('Error loading image')).toBeVisible();
  expect(externalRequests).toEqual(['https://example.invalid/remote.png']);
  expect(remoteReferers).toEqual([undefined]);
});

test('sets referrerPolicy="no-referrer" on rendered image slides and omits the Referer header', async ({
  page,
  externalRequests,
}) => {
  const imageReferers: Array<{ url: string; referer: string | undefined }> = [];
  page.on('request', (request) => {
    const url = request.url();
    if (
      url.endsWith('/test-fixtures/fixture-image.svg') ||
      url === 'https://example.invalid/export-check.png'
    ) {
      imageReferers.push({ url, referer: request.headers()['referer'] });
    }
  });

  await loadMarkdownText(
    page,
    [
      '# Bundled',
      '',
      '![Bundled image](/test-fixtures/fixture-image.svg)',
      '',
      '# Remote export check',
      '',
      '![Remote export image](https://example.invalid/export-check.png)',
    ].join('\n')
  );

  const slideImage = page.getByAltText('Bundled image');
  await expect(slideImage).toBeVisible();
  await expect(slideImage).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect
    .poll(() => slideImage.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);

  // Trigger PowerPoint export so `pptxExport.ts` also fetches the remote image URL.
  const download = page.waitForEvent('download', { timeout: 60_000 });
  await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
  await page.getByRole('menuitem', { name: /PowerPoint/ }).click();
  await download;

  expect(externalRequests).toContain('https://example.invalid/export-check.png');
  expect(imageReferers.length).toBeGreaterThanOrEqual(2);
  expect(imageReferers.every((entry) => entry.referer === undefined)).toBe(true);
});

test('keeps a quote in an image destination inside the src attribute', async ({ page }) => {
  // String-built markup would close src at the quote and run the onload handler.
  await loadMarkdownText(
    page,
    '# Breakout\n\n![x](/test-fixtures/fixture-image.svg" onload="window.fixtureAttack=true)\n'
  );
  await waitForSlidesToSettle(page);

  expect(await page.evaluate(() => 'fixtureAttack' in window)).toBe(false);
  await expect(page.locator('[onload], [onerror]')).toHaveCount(0);
});

test('sanitizes script URLs in Mermaid links under the strict security level', async ({
  page,
  cspViolations,
}) => {
  await loadMarkdownText(
    page,
    '# Link\n\n```mermaid\nflowchart TD\n  A["<img src=x onerror=window.fixtureAttack=true>"] --> B\n  click A href "javascript:window.fixtureAttack=true"\n```\n'
  );
  await waitForSlidesToSettle(page);

  const linkTargets = await page
    .locator('.slide-svg a')
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') ?? link.getAttribute('xlink:href') ?? '')
    );
  expect(linkTargets.length).toBeGreaterThan(0);
  expect(linkTargets.filter((target) => /^\s*javascript:/i.test(target))).toEqual([]);
  // Sanitized HTML labels may keep an <img>, but never an event-handler attribute.
  await expect(page.locator('.slide-svg [onerror]')).toHaveCount(0);
  expect(await page.evaluate(() => 'fixtureAttack' in window)).toBe(false);
  // Mermaid parses the hostile onerror attribute briefly before sanitizing; CSP blocks it too.
  expect(cspViolations.every((directive) => directive === 'script-src-attr')).toBe(true);
  cspViolations.length = 0;
});

test('renders the bundled sample deck without errors or outside requests', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /try demo/i }).click();
  await page.getByRole('button', { name: /grid/i }).click();
  await waitForSlidesToSettle(page);

  // Five Mermaid diagram slides and one bundled image slide on Slide 3; any broken diagram or remote request fails here.
  await expect(page.locator('[data-slide-state]')).toHaveCount(6);
  await expect(page.locator('[data-slide-state="error"]')).toHaveCount(0);
  await expect(page.locator('.slide-svg > svg')).toHaveCount(5);

  // Bundled NASA VR photo (960x959) on Slide 3 must fit completely inside the desktop viewport.
  await page.getByRole('button').filter({ hasText: /^Mix images alongside diagrams/ }).click();
  await expect(page.getByText('3 of 6')).toBeVisible();
  const sampleImage = page.getByAltText(/NASA Ames Virtual Environment workstation/i);
  await expect(sampleImage).toBeVisible();
  await expect
    .poll(() => sampleImage.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const imageBox = await sampleImage.boundingBox();
  const viewport = page.viewportSize();
  expect(imageBox && viewport).toBeTruthy();
  if (imageBox && viewport) {
    expect(imageBox.y + imageBox.height).toBeLessThanOrEqual(viewport.height);
    expect(imageBox.x + imageBox.width).toBeLessThanOrEqual(viewport.width);
  }
  expect(externalRequests).toEqual([]);
});

test('auto-hide header frees full slide height and Settings/Export dismiss on Escape or main click', async ({
  page,
}) => {
  await loadMarkdownText(
    page,
    '# Slide\n\n```mermaid\ngraph TD\n  A --> B\n```\n'
  );
  await waitForSlidesToSettle(page);

  const viewport = page.viewportSize();
  expect(viewport).toBeTruthy();

  const main = page.getByRole('main');
  const header = page.getByRole('banner');
  const initialMainBox = await main.boundingBox();
  expect(initialMainBox).toBeTruthy();
  expect(initialMainBox!.y).toBeGreaterThan(0);

  // Clicking on the slide stage dismisses Export and Settings even in default mode.
  await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
  await expect(page.getByRole('menu', { name: 'Export deck' })).toBeVisible();
  await main.click({ position: { x: 100, y: 100 } });
  await expect(page.getByRole('menu', { name: 'Export deck' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await page.getByRole('switch', { name: 'Auto-hide Header' }).click();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Settings' })).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: 'Slide' })).toBeVisible();

  // Clicking on the slide stage also dismisses Settings when the header uses an overlay transform.
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await main.click({ position: { x: 100, y: 200 } });
  await expect(page.getByRole('dialog', { name: 'Settings' })).toHaveCount(0);

  const expandedMainBox = await main.boundingBox();
  expect(expandedMainBox).toBeTruthy();
  expect(expandedMainBox!.y).toBe(0);
  expect(expandedMainBox!.height).toBe(viewport!.height);

  // Wait for the 2s auto-hide timer and CSS transform to slide the header above the viewport.
  await expect
    .poll(async () => {
      const box = await header.boundingBox();
      return box ? box.y + box.height : 1;
    })
    .toBeLessThanOrEqual(0);
});
