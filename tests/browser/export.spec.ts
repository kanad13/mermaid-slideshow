/**
 * Export tests generate real files from the production build and inspect them outside the browser:
 * PDFs with Poppler (`pdfinfo`, `pdftotext`, `pdftoppm`) and PowerPoint files with `unzip`.
 */
import { execFileSync } from 'node:child_process';
import {
  FIXTURE_DECK,
  FIXTURE_SLIDE_COUNT,
  FIXTURE_TITLES,
  expect,
  loadMarkdownFile,
  test,
} from './harness';

const run = (command: string, args: string[]) =>
  execFileSync(command, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

const decodeXmlText = (xml: string) =>
  [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)]
    .map((match) => match[1])
    .join(' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

/** Counts dark pixels below the title band of a rendered page; a blank slide body has none. */
const bodyInkPixels = (pgm: Buffer) => {
  // Binary PGM: "P5\n<width> <height>\n<maxval>\n" followed by one byte per pixel.
  const header = pgm
    .subarray(0, 64)
    .toString('latin1')
    .match(/^P5\s+(\d+)\s+(\d+)\s+(\d+)\s/);
  if (!header) {
    throw new Error('pdftoppm did not produce a PGM image');
  }
  const width = Number(header[1]);
  const height = Number(header[2]);
  const pixels = pgm.subarray(header[0].length);
  const firstBodyRow = Math.floor(height * 0.3);
  let ink = 0;
  for (let index = firstBodyRow * width; index < width * height; index += 1) {
    if (pixels[index] < 160) {
      ink += 1;
    }
  }
  return ink;
};

test.describe('PDF export', () => {
  test('prints one landscape page per slide with ordered, selectable text', async ({
    page,
  }, testInfo) => {
    await page.addInitScript(() => {
      // Record the print request instead of opening the dialog; the print tree stays mounted.
      window.print = () => {
        const root = document.documentElement;
        root.dataset.printRequested = 'true';
        root.dataset.loadingAtPrint = String(
          document.querySelectorAll('.print-deck [data-slide-state="loading"]').length
        );
      };
    });
    await loadMarkdownFile(page, FIXTURE_DECK);

    await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
    await page.getByRole('menuitem', { name: /PDF/ }).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-print-requested',
      'true',
      {
        timeout: 30_000,
      }
    );
    await expect(page.locator('.print-deck')).toHaveAttribute(
      'data-print-ready',
      'true'
    );
    // The app, not the test, must wait: nothing may still be loading when print() is called.
    await expect(page.locator('html')).toHaveAttribute('data-loading-at-print', '0');

    await page.emulateMedia({ media: 'print' });
    const bounds = await page.locator('.print-slide').evaluateAll((slides) =>
      slides.map((slide) => {
        const frame = slide.getBoundingClientRect();
        const content = slide.querySelector(
          '.slide-svg > svg, img, .slide-error'
        );
        const box = content?.getBoundingClientRect();
        return Boolean(
          box &&
            box.width > 0 &&
            box.left >= frame.left - 1 &&
            box.right <= frame.right + 1 &&
            box.top >= frame.top - 1 &&
            box.bottom <= frame.bottom + 1
        );
      })
    );
    expect(bounds).toEqual(Array(FIXTURE_SLIDE_COUNT).fill(true));

    const pdfPath = testInfo.outputPath('deck.pdf');
    await page.pdf({
      path: pdfPath,
      preferCSSPageSize: true,
      printBackground: true,
    });

    const info = run('pdfinfo', [pdfPath]);
    expect(info).toMatch(new RegExp(`^Pages:\\s+${FIXTURE_SLIDE_COUNT}$`, 'm'));
    // 13.333 in × 7.5 in at 72 points per inch.
    expect(info).toMatch(/^Page size:\s+960(\.\d+)? x 540(\.\d+)? pts/m);

    const pages = run('pdftotext', ['-layout', pdfPath, '-']).split('\f');
    // pdftotext inserts line breaks where long titles wrap, so compare without whitespace.
    const compact = (text: string) => text.replace(/\s+/g, '');
    FIXTURE_TITLES.forEach((title, index) => {
      expect(compact(pages[index]), `page ${index + 1}`).toContain(compact(title));
      // The deck numbers its own pages, so numbering survives with the browser's headers turned off.
      expect(compact(pages[index]), `page ${index + 1} number`).toContain(
        `${index + 1}/${FIXTURE_SLIDE_COUNT}`
      );
    });
    const textOf = (title: string) => pages[FIXTURE_TITLES.indexOf(title)];
    expect(textOf('Flowchart diagram')).toContain('Continue?');
    expect(textOf('Duplicate sequence one')).toContain('Render fixture');
    expect(textOf('Duplicate sequence two')).toContain('Render fixture');
    expect(textOf('Malformed Mermaid input')).toContain(
      'Error rendering diagram'
    );
    expect(textOf('Broken local image')).toContain(
      '/test-fixtures/missing-image.svg'
    );

    for (const title of [
      'Flowchart diagram',
      'Normal local image',
      'Delayed local image',
    ]) {
      const pageNumber = String(FIXTURE_TITLES.indexOf(title) + 1);
      const pgm = execFileSync('pdftoppm', [
        '-gray',
        '-r',
        '36',
        '-f',
        pageNumber,
        '-l',
        pageNumber,
        pdfPath,
      ]);
      expect(bodyInkPixels(pgm), `${title} renders visible content`).toBeGreaterThan(40);
    }
  });
});

test.describe('PowerPoint export', () => {
  test('downloads a deck with one slide per fixture slide in order', async ({
    page,
  }, testInfo) => {
    await loadMarkdownFile(page, FIXTURE_DECK);

    const download = page.waitForEvent('download', { timeout: 60_000 });
    await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
    await page.getByRole('menuitem', { name: /PowerPoint/ }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('mermaid-slides.pptx');
    await expect(page.getByRole('status')).toHaveText(
      'Downloaded mermaid-slides.pptx'
    );

    const pptxPath = testInfo.outputPath('deck.pptx');
    await file.saveAs(pptxPath);

    const entries = run('unzip', ['-Z1', pptxPath]).split('\n');
    const slides = entries.filter((entry) =>
      /^ppt\/slides\/slide\d+\.xml$/.test(entry)
    );
    expect(slides).toHaveLength(FIXTURE_SLIDE_COUNT);

    const slideText = (number: number) =>
      decodeXmlText(
        run('unzip', ['-p', pptxPath, `ppt/slides/slide${number}.xml`])
      );
    FIXTURE_TITLES.forEach((title, index) => {
      expect(slideText(index + 1), `slide ${index + 1}`).toContain(title);
    });

    const slideOf = (title: string) => FIXTURE_TITLES.indexOf(title) + 1;
    expect(slideText(slideOf('Malformed Mermaid input'))).toContain(
      'Error rendering diagram'
    );
    expect(slideText(slideOf('Empty Mermaid input'))).toContain(
      'This Mermaid block is empty.'
    );
    expect(slideText(slideOf('Broken local image'))).toContain(
      'Error loading image'
    );

    // Every diagram and image that renders on screen becomes a PNG picture.
    const pictures = entries.filter((entry) =>
      /^ppt\/media\/.+\.png$/.test(entry)
    );
    expect(pictures).toHaveLength(FIXTURE_SLIDE_COUNT - 4);
    for (const picture of pictures) {
      const bytes = execFileSync('unzip', ['-p', pptxPath, picture]);
      expect(bytes.subarray(1, 4).toString('latin1'), picture).toBe('PNG');
      expect(bytes.readUInt32BE(16), `${picture} width`).toBeGreaterThan(50);
    }

    // Labels render as SVG text, so the rasterized flowchart is not a blank box.
    const flowchartRels = run('unzip', [
      '-p',
      pptxPath,
      `ppt/slides/_rels/slide${slideOf('Flowchart diagram')}.xml.rels`,
    ]);
    const flowchartImage = flowchartRels.match(
      /Target="\.\.\/media\/([^"]+\.png)"/
    )?.[1];
    expect(flowchartImage).toBeTruthy();
    const flowchartPng = execFileSync('unzip', [
      '-p',
      pptxPath,
      `ppt/media/${flowchartImage}`,
    ]);
    expect(flowchartPng.length).toBeGreaterThan(5_000);

    // Edge labels hide the edge line behind them, as on screen. Mermaid's default theme paints the
    // label background rgb(204, 204, 204); its SVG-text mode draws it at half opacity, which turns
    // it into rgb(230, 230, 230) over white and lets the line show through the label text.
    const labelBackgroundPixels = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('No 2D canvas context');
      }
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let count = 0;
      for (let index = 0; index < data.length; index += 4) {
        if (
          Math.abs(data[index] - 204) <= 2 &&
          Math.abs(data[index + 1] - 204) <= 2 &&
          Math.abs(data[index + 2] - 204) <= 2
        ) {
          count += 1;
        }
      }
      return count;
    }, flowchartPng.toString('base64'));
    expect(labelBackgroundPixels).toBeGreaterThan(1_000);
  });

  test('exports the 6-slide built-in sample deck (ELK, sequence, image, mindmap, git, handDrawn) with zero error slides', async ({
    page,
    externalRequests,
  }, testInfo) => {
    await page.goto('/');
    await page.getByRole('button', { name: /try live demo/i }).click();

    const download = page.waitForEvent('download', { timeout: 60_000 });
    await page.getByRole('button', { name: 'Export PDF / PPTX' }).click();
    await page.getByRole('menuitem', { name: /PowerPoint/ }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('mermaid-slides.pptx');

    const pptxPath = testInfo.outputPath('sample-deck.pptx');
    await file.saveAs(pptxPath);

    const entries = run('unzip', ['-Z1', pptxPath]).split('\n');
    const slides = entries.filter((entry) => /^ppt\/slides\/slide\d+\.xml$/.test(entry));
    const pictures = entries.filter((entry) => /^ppt\/media\/.+\.png$/.test(entry));
    expect(slides).toHaveLength(6);
    expect(pictures).toHaveLength(6);

    for (let i = 1; i <= 6; i++) {
      const xml = decodeXmlText(run('unzip', ['-p', pptxPath, `ppt/slides/slide${i}.xml`]));
      expect(xml, `sample slide ${i} should not export as an error card`).not.toContain(
        'Error rendering diagram'
      );
      expect(xml, `sample slide ${i} should not export as a broken image`).not.toContain(
        'Error loading image'
      );
    }

    expect(externalRequests).toEqual([]);
  });
});
