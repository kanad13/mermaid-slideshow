/**
 * Verifies the start-screen header navigation, PDF and PowerPoint export advertising without a
 * duplicate interactive export menu, one-click demo action, and ADR-080 wording.
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { EditorHeader } from '../EditorHeader';

describe('EditorHeader', () => {
  it('advertises PDF and PowerPoint export in the hero without mounting an interactive export button', () => {
    render(<EditorHeader />);

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('heading', { level: 1 })).toHaveTextContent(
      /PDF, and PowerPoint/i
    );
    expect(within(header).queryByRole('button', { name: /export/i })).not.toBeInTheDocument();
  });

  it('provides navigation links to page sections and GitHub', () => {
    render(<EditorHeader />);

    const nav = screen.getByRole('navigation', { name: /primary/i });
    expect(within(nav).getByRole('link', { name: 'Why' })).toHaveAttribute(
      'href',
      '#why-mermaid-slides'
    );
    expect(within(nav).getByRole('link', { name: 'Preview' })).toHaveAttribute('href', '#showcase');
    expect(within(nav).getByRole('link', { name: 'How it works' })).toHaveAttribute(
      'href',
      '#how-it-works'
    );
    expect(within(nav).getByRole('link', { name: 'Features' })).toHaveAttribute('href', '#features');
    expect(within(nav).getByRole('link', { name: 'Run offline' })).toHaveAttribute(
      'href',
      '#run-offline'
    );
    expect(within(nav).getByRole('link', { name: 'VS Code' })).toHaveAttribute(
      'href',
      '#vscode-extensions'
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

    const header = screen.getByRole('banner');
    const heroGuidesLink = within(header).getByRole('link', { name: /read guides/i });
    expect(heroGuidesLink).toHaveAttribute('href', 'guides/');
    expect(heroGuidesLink).toHaveAttribute('target', '_blank');
    expect(heroGuidesLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(header).queryByRole('link', { name: /see preview/i })).not.toBeInTheDocument();
  });

  it('invokes onTryDemo when the one-click demo button is clicked', () => {
    const onTryDemo = vi.fn();
    render(<EditorHeader onTryDemo={onTryDemo} />);

    fireEvent.click(screen.getByRole('button', { name: /try live demo/i }));
    expect(onTryDemo).toHaveBeenCalledTimes(1);
  });

  it('describes local loading instead of uploading and omits the redundant self-link', () => {
    render(<EditorHeader />);

    expect(screen.getByText(/load a markdown file/i)).toBeInTheDocument();
    expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
    expect(screen.getByText(/nothing is uploaded/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /visit mermaid-slides\.com/i })
    ).not.toBeInTheDocument();
  });
});
