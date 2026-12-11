/**
 * Loads Mermaid once per page and renders diagram source to SVG markup for the viewer, grid, PDF, and
 * PowerPoint paths.
 *
 * Every render runs with `securityLevel: 'strict'`, which encodes HTML in labels and disables click
 * handlers because diagram source comes from untrusted Markdown. Renders are serialized through a
 * single Promise queue so concurrent dark on-screen renders and light PDF/PowerPoint exports never
 * race on Mermaid's global configuration, while initializing via `mermaid.initialize()` lets author
 * YAML front matter continue to override the site theme (ADR-030).
 */
type Mermaid = (typeof import('mermaid'))['default'];
type RenderTheme = 'light' | 'dark';

const MERMAID_THEME: Record<RenderTheme, 'redux-color' | 'redux-dark-color'> = {
  light: 'redux-color',
  dark: 'redux-dark-color',
};

let mermaidLoad: Promise<Mermaid> | undefined;
let renderQueue: Promise<unknown> = Promise.resolve();
let renderSequence = 0;

const loadMermaid = (): Promise<Mermaid> => {
  mermaidLoad ??= import('mermaid')
    .then(({ default: mermaid }) => mermaid)
    .catch((error: unknown) => {
      // Allow a later render to retry after a transient chunk-load failure.
      mermaidLoad = undefined;
      throw error;
    });
  return mermaidLoad;
};

const resolveOsTheme = (): RenderTheme => {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
};

// PowerPoint, Keynote, and canvas rasterization do not render HTML inside SVG <foreignObject>, so
// export renders ask Mermaid for plain SVG <text> labels through a per-diagram directive.
const SVG_TEXT_DIRECTIVE =
  '%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%';

const withSvgTextLabels = (code: string): string => {
  const lines = code.split('\n');
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex(
      (line, index) => index > 0 && line.trim() === '---'
    );
    if (end !== -1) {
      return [
        ...lines.slice(0, end + 1),
        SVG_TEXT_DIRECTIVE,
        ...lines.slice(end + 1),
      ].join('\n');
    }
  }
  return `${SVG_TEXT_DIRECTIVE}\n${code}`;
};

interface RenderOptions {
  /** Produce labels as SVG text instead of HTML, for consumers outside the browser DOM. */
  svgTextLabels?: boolean;
  /** Override OS color-scheme detection (exports force `'light'` so printed/PPTX slides stay light). */
  theme?: RenderTheme;
}

/**
 * Renders Mermaid diagram source to sanitized SVG markup.
 *
 * @param code Raw Mermaid diagram source extracted from Markdown.
 * @param options Optional rendering flags for SVG text labels and explicit theme override.
 * @returns Sanitized SVG markup produced by Mermaid.
 * @throws Error when the diagram block is empty or Mermaid fails to parse/render it.
 */
export const renderMermaid = (
  code: string,
  { svgTextLabels = false, theme }: RenderOptions = {}
): Promise<string> => {
  if (!code.trim()) {
    return Promise.reject(new Error('This Mermaid block is empty.'));
  }

  const run = async (): Promise<string> => {
    const mermaid = await loadMermaid();
    const resolvedTheme = theme ?? resolveOsTheme();
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: MERMAID_THEME[resolvedTheme],
    });

    renderSequence += 1;
    const id = `mermaid-render-${renderSequence}`;

    try {
      const { svg } = await mermaid.render(
        id,
        svgTextLabels ? withSvgTextLabels(code) : code
      );
      return svg;
    } finally {
      // Mermaid measures text in a temporary container on document.body; a failed parse can leave it.
      document.getElementById(`d${id}`)?.remove();
      document.getElementById(id)?.remove();
    }
  };

  // Chain onto the queue regardless of prior rejection so one malformed diagram never stalls later ones.
  const next = renderQueue.then(run, run);
  renderQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
};
