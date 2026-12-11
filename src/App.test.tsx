/**
 * Top-level editor/viewer switching and editor state preservation across navigation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import mermaid from 'mermaid';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    vi.mocked(mermaid.render).mockResolvedValue({
      svg: '<svg><text>ok</text></svg>',
      diagramType: 'flowchart',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders editor by default', () => {
    render(<App />);

    expect(screen.getByText(/choose file/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start slideshow/i })).toBeInTheDocument();
  });

  it('has correct initial state', () => {
    render(<App />);

    expect(screen.queryByText(/diagram counter/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /grid view/i })).not.toBeInTheDocument();
  });

  it('preserves editor Markdown when returning from the viewer', () => {
    const deck = '# Architecture\n\n```mermaid\ngraph TD\n  A --> B\n```\n';
    render(<App />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: deck },
    });
    fireEvent.click(screen.getByRole('button', { name: /start slideshow/i }));

    expect(screen.getByRole('heading', { name: 'Architecture' })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.getByRole('textbox')).toHaveValue(deck);
    expect(screen.getByRole('button', { name: /start slideshow/i })).toBeEnabled();
  });
});