/**
 * Verifies native OS light/dark theming on production builds with real Mermaid: dark first paint
 * without CSP violations or storage, dark-mode Mermaid rendering across all fixture slides, author
 * frontmatter theme preservation, and light-only PDF and PowerPoint exports while in dark OS mode.
 */
import { execFileSync } from 'node:child_process';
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

const parseRgb = (cssColor: string): [number, number, number] => {
  const match = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Unexpected RGB color: ${cssColor}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
};

const luminance = ([r, g, b]: [number, number, number]) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

test.describe('native OS dark theme', () => {
  test.use({ colorScheme: 'dark' });

  test('paints dark landing and legal dialogs natively without storage or CSP violations', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      'content',
      'light dark'
    );

    const bodyBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(luminance(parseRgb(bodyBg)), `body bg ${bodyBg}`).toBeLessThan(40);

    // Showcase <picture> elements automatically pick dark-mode previews via prefers-color-scheme.
    await page.locator('#showcase').scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page.getByAltText(/full-screen viewer/i).evaluate((img: HTMLImageElement) => ({
          width: img.naturalWidth,
          src: img.currentSrc,
        }))
      )
      .toEqual({ width: 1280, src: expect.stringMatching(/previews\/viewer-dark\.png$/) });
    await expect
      .poll(() =>
        page.getByAltText(/grid overview/i).evaluate((img: HTMLImageElement) => ({
          width: img.naturalWidth,
          src: img.currentSrc,
        }))
      )
      .toEqual({ width: 1280, src: expect.stringMatching(/previews\/grid-dark\.png$/) });

    // Legal dialogs adopt the dark surface as well.
    await page.getByRole('button', { name: 'Privacy Notice' }).click();
    const dialog = page.getByRole('dialog', { name: 'Privacy Notice' });
    const dialogBg = await dialog.evaluate(
      (element) => getComputedStyle(element).backgroundColor
    );
    expect(luminance(parseRgb(dialogBg)), `dialog bg ${dialogBg}`).toBeLessThan(
      50
    );
    await page.keyboard.press('Escape');

    // No browser storage APIs are populated (ADR-010, ADR-080).
    const storageCounts = await page.evaluate(() => ({
      local: window.localStorage.length,
      session: window.sessionStorage.length,
      cookies: document.cookie.length,
    }));
    expect(storageCounts).toEqual({ local: 0, session: 0, cookies: 0 });
  });

  test('renders dark viewer, grid, error cards, and dark Mermaid diagrams while preserving author frontmatter', async ({
    page,
  }) => {
    await loadMarkdownFile(page, FIXTURE_DECK);
    await waitForSlidesToSettle(page);

    const mainBg = await page
      .getByRole('main')
      .evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(luminance(parseRgb(mainBg)), `viewer main bg ${mainBg}`).toBeLessThan(
      40
    );

    // Viewer header advertises and operates Export PDF / PPTX.
    await expect(
      page.getByRole('button', { name: 'Export PDF / PPTX' })
    ).toBeVisible();

    // Open grid and settle the entire fixture deck in dark mode.
    await page.getByRole('button', { name: /grid/i }).click();
    await waitForSlidesToSettle(page);

    await expect(page.locator('[data-slide-state]')).toHaveCount(
      FIXTURE_SLIDE_COUNT
    );
    await expect(page.locator('[data-slide-state="error"]')).toHaveCount(4);
    await expect(page.locator('.slide-svg > svg')).toHaveCount(15);

    // Dark Mermaid SVG paints dark nodes (#111113) with high-contrast light strokes (#FFFFFF).
    const firstSvgStyle = await page
      .locator('.slide-svg > svg style')
      .first()
      .textContent();
    expect(firstSvgStyle).toBeTruthy();
    expect(firstSvgStyle).toContain('fill:#111113');

    // Author YAML frontmatter theme overrides the app's OS dark theme (ADR-030).
    await page.keyboard.press('Escape');
    await loadMarkdownText(
      page,
      [
        '# Custom Forest',
        '',
        '```mermaid',
        '---',
        'config:',
        '  theme: forest',
        '---',
        'flowchart TD',
        '  A[Alpha] --> B[Beta]',
        '```',
        '',
      ].join('\n')
    );
    await waitForSlidesToSettle(page);
    const forestStyle = await page
      .locator('.slide-svg > svg style')
      .first()
      .textContent();
    // Mermaid's forest theme paints green fills (#cde498) rather than dark theme fills.
    expect(forestStyle?.toLowerCase()).toContain('#cde498');
  });

  test('keeps PDF and PowerPoint exports light even when OS prefers dark mode', async ({
    page,
  }, testInfo) => {
    await page.addInitScript(() => {
      window.print = () => {
        document.documentElement.dataset.printRequested = 'true';
      };
    });
    await loadMarkdownFile(page, FIXTURE_DECK);
    await waitForSlidesToSettle(page);

    // 1. Trigger PDF print tree while OS colorScheme is dark.
    await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
    await page.getByRole('menuitem', { name: /PDF/ }).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-print-requested',
      'true',
      { timeout: 30_000 }
    );
    await expect(page.locator('.print-deck')).toHaveAttribute(
      'data-print-ready',
      'true'
    );

    // Print slides, error cards, and print Mermaid SVGs stay strictly light.
    const printColors = await page.evaluate(() => {
      const slide = document.querySelector('.print-slide');
      const errorCard = document.querySelector('.print-deck .slide-error');
      const firstPrintSvgStyle = document.querySelector(
        '.print-deck .slide-svg > svg style'
      )?.textContent;
      return {
        slideBg: slide ? getComputedStyle(slide).backgroundColor : '',
        errorBg: errorCard ? getComputedStyle(errorCard).backgroundColor : '',
        firstPrintSvgStyle: firstPrintSvgStyle ?? '',
      };
    });
    expect(printColors.slideBg).toBe('rgb(255, 255, 255)');
    // Tailwind bg-red-50 is rgb(254, 242, 242); dark:bg-red-950/50 must NOT leak into .print-deck.
    expect(luminance(parseRgb(printColors.errorBg))).toBeGreaterThan(220);
    // Print Mermaid SVG uses light node fills, not dark-theme #111113.
    expect(printColors.firstPrintSvgStyle).not.toContain('fill:#111113');

    // Dismiss print tree before triggering PowerPoint export.
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));

    // 2. Download PowerPoint deck while OS colorScheme is dark and verify light flowchart PNG.
    const download = page.waitForEvent('download', { timeout: 60_000 });
    await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
    await page.getByRole('menuitem', { name: /PowerPoint/ }).click();
    const file = await download;
    const pptxPath = testInfo.outputPath('dark-os-deck.pptx');
    await file.saveAs(pptxPath);

    const flowchartSlideNumber = FIXTURE_TITLES.indexOf('Flowchart diagram') + 1;
    const flowchartRels = execFileSync(
      'unzip',
      ['-p', pptxPath, `ppt/slides/_rels/slide${flowchartSlideNumber}.xml.rels`],
      { encoding: 'utf8' }
    );
    const flowchartImage = flowchartRels.match(
      /Target="\.\.\/media\/([^"]+\.png)"/
    )?.[1];
    expect(flowchartImage).toBeTruthy();
    const flowchartPng = execFileSync('unzip', [
      '-p',
      pptxPath,
      `ppt/media/${flowchartImage}`,
    ]);

    // Light Mermaid theme renders light edge-label background rgb(204, 204, 204) on white canvas.
    const { whiteCorners, lightLabelPixels } = await page.evaluate(
      async (base64) => {
        const image = new Image();
        image.src = `data:image/png;base64,${base64}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        const topLeft = [data[0], data[1], data[2]];
        let lightLabel = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (
            Math.abs(data[i] - 204) <= 2 &&
            Math.abs(data[i + 1] - 204) <= 2 &&
            Math.abs(data[i + 2] - 204) <= 2
          ) {
            lightLabel += 1;
          }
        }
        return {
          whiteCorners:
            topLeft[0] === 255 && topLeft[1] === 255 && topLeft[2] === 255,
          lightLabelPixels: lightLabel,
        };
      },
      flowchartPng.toString('base64')
    );
    expect(whiteCorners).toBe(true);
    expect(lightLabelPixels).toBeGreaterThan(1_000);
  });
});
