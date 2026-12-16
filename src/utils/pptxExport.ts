/**
 * Builds a PowerPoint deck in the browser and downloads it, with no upload or conversion service.
 *
 * Each slide holds its title as native, editable text and its diagram or image as a PNG. PNG imports
 * into PowerPoint, Keynote, Google Slides, and LibreOffice alike, while SVG pictures need a PNG
 * fallback for older PowerPoint, are not imported by Google Slides, and lose Mermaid's HTML labels.
 * A slide that cannot be rendered carries an error note instead, so one failure never aborts the deck.
 */
import { renderMermaid } from './mermaidRenderer';
import type { Diagram } from '../types/diagram';

/** PowerPoint's 16:9 "Widescreen" layout, in inches. */
const SLIDE = { width: 13.333, height: 7.5 } as const;
const MARGIN = 0.4;
const TITLE_HEIGHT = 0.9;
const CSS_PIXELS_PER_INCH = 96;
// Browsers cap canvas size; 4096 px per side stays within every engine's limit and memory budget.
const MAX_CANVAS_SIDE = 4096;
const MAX_RASTER_SCALE = 3;
const MAX_ERROR_SOURCE_CHARACTERS = 1200;

interface Raster {
  dataUrl: string;
  /** Natural size in CSS pixels, used to keep the picture's aspect ratio and avoid enlarging it. */
  width: number;
  height: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const loadImage = (
  src: string,
  crossOrigin: boolean
): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    // Set before `src` so remote Markdown image hosts never receive a Referer header.
    image.referrerPolicy = 'no-referrer';
    if (crossOrigin) {
      image.crossOrigin = 'anonymous';
    }
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error(`The image could not be loaded: ${src}`));
    image.src = src;
  });

const rasterize = (
  image: HTMLImageElement,
  width: number,
  height: number
): Raster => {
  const scale = Math.min(
    MAX_RASTER_SCALE,
    MAX_CANVAS_SIDE / Math.max(width, height)
  );
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('The browser could not create a drawing surface.');
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  // toDataURL throws a SecurityError when a cross-origin image tainted the canvas.
  return { dataUrl: canvas.toDataURL('image/png'), width, height };
};

const svgToRaster = async (svgMarkup: string): Promise<Raster> => {
  // Mermaid serializes with HTML rules, so parse as HTML and re-serialize as well-formed XML.
  const svg = new DOMParser()
    .parseFromString(svgMarkup, 'text/html')
    .querySelector('svg');
  const viewBox = svg
    ?.getAttribute('viewBox')
    ?.split(/[\s,]+/)
    .map(Number);
  const width = viewBox?.[2] ?? 0;
  const height = viewBox?.[3] ?? 0;
  if (!svg || !(width > 0 && height > 0)) {
    throw new Error('The diagram has no measurable size.');
  }

  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.style.removeProperty('max-width');
  // Mermaid's SVG-text labels paint their background at half opacity, so the edge line would show
  // through the label text. On screen the HTML label background is opaque; match it.
  for (const background of svg.querySelectorAll<SVGRectElement>(
    '.edgeLabel rect'
  )) {
    background.style.opacity = '1';
  }
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: 'image/svg+xml',
    })
  );
  try {
    return rasterize(await loadImage(url, false), width, height);
  } finally {
    URL.revokeObjectURL(url);
  }
};

const imageToRaster = async (src: string): Promise<Raster> => {
  const url = new URL(src, document.baseURI);
  const image = await loadImage(
    url.href,
    url.origin !== window.location.origin
  );
  try {
    return rasterize(image, image.naturalWidth, image.naturalHeight);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'SecurityError') {
      throw new Error(`The image host does not allow embedding: ${src}`);
    }
    throw error;
  }
};

/** Centers the picture in the box, shrinking it to fit and never enlarging it past natural size. */
const fitWithin = ({ width, height }: Raster, box: Box): Box => {
  const naturalWidth = width / CSS_PIXELS_PER_INCH;
  const naturalHeight = height / CSS_PIXELS_PER_INCH;
  const scale = Math.min(1, box.w / naturalWidth, box.h / naturalHeight);
  const w = naturalWidth * scale;
  const h = naturalHeight * scale;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
};

const describeError = (error: unknown): string =>
  error instanceof Error && error.message ? error.message : 'Unknown error';

interface PptxExportOptions {
  showTitles: boolean;
  fileName: string;
  onProgress?: (_completed: number, _total: number) => void;
}

export const exportPptx = async (
  diagrams: Diagram[],
  { showTitles, fileName, onProgress }: PptxExportOptions
): Promise<void> => {
  // Loaded on demand so the viewer never downloads the PowerPoint writer unless it is used.
  const { default: PptxGenJS } = await import('pptxgenjs');
  const deck = new PptxGenJS();
  deck.layout = 'LAYOUT_WIDE';
  deck.title = fileName;

  for (const [index, diagram] of diagrams.entries()) {
    const slide = deck.addSlide();
    slide.background = { color: 'FFFFFF' };
    const title = showTitles ? diagram.title : undefined;

    if (title) {
      slide.addText(title, {
        x: MARGIN,
        y: MARGIN,
        w: SLIDE.width - 2 * MARGIN,
        h: TITLE_HEIGHT,
        align: 'center',
        bold: true,
        color: '1D4ED8',
        fontSize: 28,
        fit: 'shrink',
      });
    }

    const top = title ? MARGIN + TITLE_HEIGHT + 0.15 : MARGIN;
    const body: Box = {
      x: MARGIN,
      y: top,
      w: SLIDE.width - 2 * MARGIN,
      h: SLIDE.height - top - MARGIN,
    };

    try {
      const raster =
        diagram.type === 'image'
          ? await imageToRaster(diagram.src ?? '')
          : await svgToRaster(
              await renderMermaid(diagram.code, {
                svgTextLabels: true,
                theme: 'light',
              })
            );
      slide.addImage({
        data: raster.dataUrl,
        ...fitWithin(raster, body),
        altText: diagram.alt || title || `Slide ${index + 1}`,
      });
    } catch (error) {
      const isImage = diagram.type === 'image';
      const source = isImage
        ? ''
        : diagram.code.slice(0, MAX_ERROR_SOURCE_CHARACTERS);
      slide.addText(
        [
          {
            text: isImage ? 'Error loading image' : 'Error rendering diagram',
            options: {
              bold: true,
              color: 'B91C1C',
              fontSize: 18,
              breakLine: true,
            },
          },
          {
            text: describeError(error),
            options: { color: 'B91C1C', fontSize: 14, breakLine: true },
          },
          ...(source
            ? [
                {
                  text: source,
                  options: {
                    color: '374151',
                    fontFace: 'Courier New',
                    fontSize: 10,
                  },
                },
              ]
            : []),
        ],
        {
          ...body,
          align: 'center',
          valign: 'middle',
          fill: { color: 'FEF2F2' },
        }
      );
    }

    onProgress?.(index + 1, diagrams.length);
  }

  await deck.writeFile({ fileName });
};
