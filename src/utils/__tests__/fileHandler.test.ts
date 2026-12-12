/**
 * Verifies Markdown file extension/MIME validation and real FileReader text reading and error
 * rejection in jsdom.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { isValidFile, readFileAsText } from '../fileHandler';

describe('fileHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('isValidFile', () => {
    it('accepts markdown files by extension', () => {
      const mdFile = new File(['content'], 'test.md', { type: 'text/plain' });
      const markdownFile = new File(['content'], 'test.markdown', {
        type: 'text/plain',
      });

      expect(isValidFile(mdFile)).toBe(true);
      expect(isValidFile(markdownFile)).toBe(true);
    });

    it('accepts files by MIME type and txt extension', () => {
      const markdownFile = new File(['content'], 'test.md', {
        type: 'text/markdown',
      });
      const plainTextFile = new File(['content'], 'test.txt', {
        type: 'text/plain',
      });

      expect(isValidFile(markdownFile)).toBe(true);
      expect(isValidFile(plainTextFile)).toBe(true);
    });

    it('rejects unsupported file types', () => {
      const jsonFile = new File(['{}'], 'test.json', {
        type: 'application/json',
      });
      const imageFile = new File([''], 'test.jpg', { type: 'image/jpeg' });

      expect(isValidFile(jsonFile)).toBe(false);
      expect(isValidFile(imageFile)).toBe(false);
    });
  });

  describe('readFileAsText', () => {
    it('reads real text content from a File', async () => {
      const content = '# Slide\n\n```mermaid\ngraph TD\n  A --> B\n```';
      const file = new File([content], 'deck.md', { type: 'text/markdown' });

      await expect(readFileAsText(file)).resolves.toBe(content);
    });

    it('rejects when FileReader encounters an error', async () => {
      const readSpy = vi
        .spyOn(FileReader.prototype, 'readAsText')
        .mockImplementation(function (this: FileReader) {
          this.onerror?.(new ProgressEvent('error') as ProgressEvent<FileReader>);
        });

      const file = new File(['content'], 'deck.md', { type: 'text/markdown' });
      await expect(readFileAsText(file)).rejects.toThrow('Error reading file');
      readSpy.mockRestore();
    });
  });
});
