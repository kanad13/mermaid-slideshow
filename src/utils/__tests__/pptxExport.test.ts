/**
 * Behavioral unit tests for PowerPoint image loading privacy invariants: verifies that images
 * fetched for `.pptx` rasterization configure `referrerPolicy = 'no-referrer'` (and
 * `crossOrigin = 'anonymous'` for remote origins) before assigning `src`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Diagram } from '../../types/diagram';
import { exportPptx } from '../pptxExport';

const addImageMock = vi.fn();
const addTextMock = vi.fn();
const writeFileMock = vi.fn().mockResolvedValue(undefined);

vi.mock('pptxgenjs', () => ({
  default: class MockPptxGenJS {
    layout = '';
    title = '';

    addSlide() {
      return {
        background: {},
        addText: addTextMock,
        addImage: addImageMock,
      };
    }

    writeFile(options: { fileName: string }) {
      return writeFileMock(options);
    }
  },
}));

describe('exportPptx image referrer policy', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    globalThis.Image = OriginalImage;
    vi.restoreAllMocks();
    addImageMock.mockClear();
    addTextMock.mockClear();
    writeFileMock.mockClear();
  });

  it('sets referrerPolicy to no-referrer before assigning src for remote and local images', async () => {
    const loads: Array<{
      src: string;
      referrerPolicy: string;
      crossOrigin: string | null;
    }> = [];

    class RecordingImage {
      referrerPolicy = '';
      crossOrigin: string | null = null;
      naturalWidth = 320;
      naturalHeight = 180;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private currentSrc = '';

      get src() {
        return this.currentSrc;
      }

      set src(value: string) {
        this.currentSrc = value;
        loads.push({
          src: value,
          referrerPolicy: this.referrerPolicy,
          crossOrigin: this.crossOrigin,
        });
        queueMicrotask(() => this.onload?.());
      }
    }

    globalThis.Image = RecordingImage as unknown as typeof Image;

    const fillRect = vi.fn();
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillStyle: '',
      fillRect,
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,iVBORw0KGgo='
    );

    const diagrams: Diagram[] = [
      {
        id: 'slide-remote',
        code: '',
        type: 'image',
        src: 'https://example.invalid/diagram.png',
        alt: 'Remote architecture',
        title: 'Remote image',
      },
      {
        id: 'slide-local',
        code: '',
        type: 'image',
        src: '/test-fixtures/fixture-image.svg',
        alt: 'Local diagram',
        title: 'Local image',
      },
    ];

    await exportPptx(diagrams, {
      showTitles: true,
      fileName: 'privacy-check.pptx',
    });

    expect(loads).toEqual([
      {
        src: 'https://example.invalid/diagram.png',
        referrerPolicy: 'no-referrer',
        crossOrigin: 'anonymous',
      },
      {
        src: `${window.location.origin}/test-fixtures/fixture-image.svg`,
        referrerPolicy: 'no-referrer',
        crossOrigin: null,
      },
    ]);
    expect(addImageMock).toHaveBeenCalledTimes(2);
    expect(writeFileMock).toHaveBeenCalledWith({
      fileName: 'privacy-check.pptx',
    });
  });
});
