/**
 * Loads Mermaid once per page and renders diagram source to SVG markup for the viewer, grid, PDF, and
 * PowerPoint paths.
 *
 * Mermaid is initialized once with `securityLevel: 'strict'`, which encodes HTML in labels and
 * disables click handlers, because diagram source comes from untrusted Markdown. Every render gets a
 * fresh ID so duplicate diagrams on one page never share SVG element IDs or style scopes.
 */
type Mermaid = (typeof import('mermaid'))['default'];

let mermaidLoad: Promise<Mermaid> | undefined;
let renderSequence = 0;

const loadMermaid = (): Promise<Mermaid> => {
  mermaidLoad ??= import('mermaid')
    .then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'strict',
      });
      return mermaid;
    })
    .catch((error: unknown) => {
      // Allow a later render to retry after a transient chunk-load failure.
      mermaidLoad = undefined;
      throw error;
    });
  return mermaidLoad;
};

// PowerPoint, Keynote, and canvas rasterization do not render HTML inside SVG <foreignObject>, so
// export renders ask Mermaid for plain SVG <text> labels through a per-diagram directive. A directive
// affects only this render, unlike mermaid.initialize, which would race with on-screen renders.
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
}

export const renderMermaid = async (
  code: string,
  { svgTextLabels = false }: RenderOptions = {}
): Promise<string> => {
  if (!code.trim()) {
    throw new Error('This Mermaid block is empty.');
  }

  const mermaid = await loadMermaid();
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
