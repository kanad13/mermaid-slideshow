/**
 * Verifies allowlisted guide preset resolution and ensures unknown or hostile query values never
 * inject Markdown into the editor.
 */
import { describe, expect, it } from 'vitest';
import {
  GUIDE_PRESETS,
  resolvePresetFromSearch,
  type GuidePresetId,
} from '../guidePresets';
import { parseMermaidDiagrams } from '../mermaidParser';

describe('resolvePresetFromSearch', () => {
  it('resolves every allowlisted preset to a valid multi-slide Markdown deck', () => {
    const ids = Object.keys(GUIDE_PRESETS) as GuidePresetId[];
    expect(ids).toEqual(['export', 'presentation', 'docs', 'images', 'frontmatter']);

    for (const id of ids) {
      const markdown = resolvePresetFromSearch(`?preset=${id}`);
      expect(markdown).toBe(GUIDE_PRESETS[id]);
      const slides = parseMermaidDiagrams(markdown ?? '');
      expect(slides.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('returns null for missing, unknown, prototype, or hostile preset values', () => {
    for (const search of [
      '',
      '?other=1',
      '?preset=',
      '?preset=unknown',
      '?preset=toString',
      '?preset=__proto__',
      '?preset=%3Cscript%3Ealert(1)%3C/script%3E',
    ]) {
      expect(resolvePresetFromSearch(search), search).toBeNull();
    }
  });
});
