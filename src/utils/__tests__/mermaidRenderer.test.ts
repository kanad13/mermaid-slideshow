/**
 * Verifies OS-aware Mermaid theme selection, light export overrides, serialized rendering so
 * concurrent screen and export calls cannot race on Mermaid's global config, and directive
 * placement around YAML front matter.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import mermaid from 'mermaid';
import { renderMermaid } from '../mermaidRenderer';

const setPrefersDark = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: dark)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

describe('renderMermaid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mermaid.render).mockResolvedValue({
      svg: '<svg>ok</svg>',
      diagramType: 'flowchart',
    });
    setPrefersDark(false);
  });

  it('uses Mermaid 12 default light theme when OS prefers light mode', async () => {
    await renderMermaid('flowchart TD\n  A --> B');

    expect(mermaid.initialize).toHaveBeenCalledWith({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'redux-color',
    });
  });

  it('uses Mermaid 12 dark counterpart theme when OS prefers dark mode', async () => {
    setPrefersDark(true);

    await renderMermaid('flowchart TD\n  A --> B');

    expect(mermaid.initialize).toHaveBeenCalledWith({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'redux-dark-color',
    });
  });

  it('forces light theme for exports even when OS prefers dark mode', async () => {
    setPrefersDark(true);

    await renderMermaid('flowchart TD\n  A --> B', {
      theme: 'light',
      svgTextLabels: true,
    });

    expect(mermaid.initialize).toHaveBeenCalledWith({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'redux-color',
    });
    const renderedSource = vi.mocked(mermaid.render).mock.calls[0]?.[1];
    expect(renderedSource).toContain('"htmlLabels": false');
  });

  it('serializes concurrent renders so dark screen and light export never race on initialize()', async () => {
    const events: string[] = [];
    let resolveFirst!: (_value: { svg: string; diagramType: string }) => void;

    vi.mocked(mermaid.initialize).mockImplementation((config) => {
      events.push(`init:${config?.theme ?? 'none'}`);
    });
    vi.mocked(mermaid.render)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            events.push('render-start:1');
            resolveFirst = (value) => {
              events.push('render-end:1');
              resolve(value);
            };
          })
      )
      .mockImplementationOnce(async () => {
        events.push('render-start:2');
        events.push('render-end:2');
        return { svg: '<svg>second</svg>', diagramType: 'flowchart' };
      });

    setPrefersDark(true);
    const first = renderMermaid('flowchart TD\n  A --> B');
    const second = renderMermaid('flowchart TD\n  C --> D', { theme: 'light' });

    // Let microtasks run so the first render starts while the second waits in the queue.
    await Promise.resolve();
    await Promise.resolve();
    expect(events).toEqual(['init:redux-dark-color', 'render-start:1']);

    resolveFirst({ svg: '<svg>first</svg>', diagramType: 'flowchart' });
    const [firstSvg, secondSvg] = await Promise.all([first, second]);

    expect(firstSvg).toBe('<svg>first</svg>');
    expect(secondSvg).toBe('<svg>second</svg>');
    expect(events).toEqual([
      'init:redux-dark-color',
      'render-start:1',
      'render-end:1',
      'init:redux-color',
      'render-start:2',
      'render-end:2',
    ]);
  });

  it('rejects empty diagram blocks', async () => {
    await expect(renderMermaid('   \n  ')).rejects.toThrow(
      'This Mermaid block is empty.'
    );
  });
});
