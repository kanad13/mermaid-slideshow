/**
 * Verifies the start-screen header wording, PDF and PowerPoint export advertising without a
 * duplicate interactive export menu (ADR-020), and ADR-080 local-loading wording.
 */
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { EditorHeader } from '../EditorHeader';

describe('EditorHeader', () => {
  it('advertises PDF and PowerPoint export in the header without mounting an interactive export button', () => {
    render(<EditorHeader />);

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('heading', { level: 1 })).toHaveTextContent(
      /PDF, and PowerPoint/i
    );
    expect(
      within(header).getByText(/PDF & PowerPoint \(\.pptx\) export in viewer/i)
    ).toBeInTheDocument();
    expect(within(header).queryByRole('button', { name: /export/i })).not.toBeInTheDocument();
  });

  it('describes local loading instead of uploading and omits the redundant self-link', () => {
    render(<EditorHeader />);

    expect(screen.getByText(/^load a markdown file/i)).toBeInTheDocument();
    expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
    expect(screen.getByText(/nothing is uploaded/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /visit mermaid-slides\.com/i })
    ).not.toBeInTheDocument();
  });
});
