/**
 * Verifies the start-screen header navigation, PDF and PowerPoint export messaging without
 * duplicate hero CTA buttons or an interactive export menu, and ADR-080 wording.
 */
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { EditorHeader } from '../EditorHeader';

describe('EditorHeader', () => {
  it('advertises PDF and PowerPoint export in the hero without mounting duplicate CTA buttons', () => {
    render(<EditorHeader />);

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('heading', { level: 1 })).toHaveTextContent(
      /Turn Mermaid diagrams into presentations, PDF, and PowerPoint/i
    );
    expect(within(header).queryByRole('button')).not.toBeInTheDocument();
    expect(within(header).queryByRole('link', { name: /read guides/i })).not.toBeInTheDocument();
  });

  it('provides focused navigation links to page sections, guides, and GitHub', () => {
    render(<EditorHeader />);

    const nav = screen.getByRole('navigation', { name: /primary/i });
    expect(within(nav).getByRole('link', { name: 'Features' })).toHaveAttribute('href', '#features');
    expect(within(nav).getByRole('link', { name: 'Run offline' })).toHaveAttribute(
      'href',
      '#run-offline'
    );
    expect(within(nav).getByRole('link', { name: 'FAQ' })).toHaveAttribute('href', '#faq');
    const guidesNavLink = within(nav).getByRole('link', { name: 'Guides' });
    expect(guidesNavLink).toHaveAttribute('href', 'guides/');
    expect(guidesNavLink).toHaveAttribute('target', '_blank');
    expect(guidesNavLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(nav).getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/kanad13/mermaid-slideshow'
    );
  });

  it('describes local opening instead of uploading and omits the redundant self-link', () => {
    render(<EditorHeader />);

    expect(screen.getByText(/open a markdown file/i)).toBeInTheDocument();
    expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
    expect(screen.getByText(/nothing is uploaded/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /visit mermaid-slides\.com/i })
    ).not.toBeInTheDocument();
  });
});
