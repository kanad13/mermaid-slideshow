/**
 * Verifies allowlisted guide preset resolution from URL fragments and query fallbacks, ensuring
 * unknown or hostile values never inject Markdown into the editor.
 */
import { describe, expect, it } from 'vitest';
import {
  GUIDE_PRESETS,
  resolvePresetFromLocation,
  type GuidePresetId,
} from '../guidePresets';
import { parseMermaidDiagrams } from '../mermaidParser';

describe('resolvePresetFromLocation', () => {
  it('resolves every allowlisted preset from hash or query fallback to a valid multi-slide Markdown deck', () => {
    const ids = Object.keys(GUIDE_PRESETS) as GuidePresetId[];
    expect(ids).toEqual(['export', 'presentation', 'docs', 'images', 'frontmatter']);

    for (const id of ids) {
      const fromHash = resolvePresetFromLocation({ hash: `#preset=${id}` });
      expect(fromHash).toBe(GUIDE_PRESETS[id]);
      const fromSearch = resolvePresetFromLocation({ search: `?preset=${id}` });
      expect(fromSearch).toBe(GUIDE_PRESETS[id]);
      const slides = parseMermaidDiagrams(fromHash ?? '');
      expect(slides.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('prefers hash over query fallback and returns null for missing, unknown, prototype, or hostile values', () => {
    expect(
      resolvePresetFromLocation({ hash: '#preset=docs', search: '?preset=export' })
    ).toBe(GUIDE_PRESETS.docs);

    for (const loc of [
      {},
      { hash: '#legal' },
      { hash: '#other=1' },
      { hash: '#preset=' },
      { hash: '#preset=unknown' },
      { hash: '#preset=toString' },
      { hash: '#preset=__proto__' },
      { hash: '#preset=%3Cscript%3Ealert(1)%3C/script%3E' },
      { search: '?preset=unknown' },
      { search: '?preset=__proto__' },
    ]) {
      expect(resolvePresetFromLocation(loc), JSON.stringify(loc)).toBeNull();
    }
  });
});
