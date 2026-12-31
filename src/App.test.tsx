/**
 * Top-level editor/viewer switching and editor state preservation across navigation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('pre-loads an allowlisted guide preset from hash or query fallback and ignores unknown values', () => {
    window.history.replaceState({}, '', '/#preset=export');
    const { unmount } = render(<App />);

    expect(screen.getByText('2 slides ready')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start presentation/i })).toBeEnabled();
    unmount();

    window.history.replaceState({}, '', '/?preset=export');
    const fallback = render(<App />);
    expect(screen.getByText('2 slides ready')).toBeInTheDocument();
    fallback.unmount();

    window.history.replaceState({}, '', '/#preset=unknown');
    render(<App />);
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByRole('button', { name: /start presentation/i })).toBeDisabled();
  });

  it('renders editor by default', () => {
    render(<App />);

    expect(screen.getByText(/choose file/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start presentation/i })).toBeInTheDocument();
  });

  it('starts in editor mode without viewer controls mounted', () => {
    render(<App />);

    expect(
      screen.queryByRole('button', { name: /back to editor/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /export pdf \/ pptx/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^grid$/i })
    ).not.toBeInTheDocument();
  });

  it('preserves editor Markdown when returning from the viewer and allows re-entering after edits', async () => {
    const deck = '# Architecture\n\n```mermaid\ngraph TD\n  A --> B\n```\n';
    render(<App />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: deck },
    });
    fireEvent.click(screen.getByRole('button', { name: /start presentation/i }));

    expect(screen.getByRole('heading', { name: 'Architecture' })).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('.slide-svg svg')).not.toBeNull()
    );

    fireEvent.click(screen.getByRole('button', { name: /back to editor/i }));

    const textbox = screen.getByRole('textbox');
    expect(textbox).toHaveValue(deck);
    expect(screen.getByRole('button', { name: /start presentation/i })).toBeEnabled();

    fireEvent.change(textbox, {
      target: { value: '# Revised\n\n```mermaid\ngraph TD\n  B --> C\n```\n' },
    });
    fireEvent.click(screen.getByRole('button', { name: /start presentation/i }));
    expect(screen.getByRole('heading', { name: 'Revised' })).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('.slide-svg svg')).not.toBeNull()
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('textbox')).toHaveValue(
      '# Revised\n\n```mermaid\ngraph TD\n  B --> C\n```\n'
    );
  });

  it('launches the sample deck from Try Demo and keeps the sample editable on return', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /try demo/i }));

    expect(
      screen.getByRole('heading', {
        name: 'One Markdown file becomes a presentation, PDF, and PowerPoint',
      })
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('.slide-svg svg')).not.toBeNull()
    );

    fireEvent.click(screen.getByRole('button', { name: /back to editor/i }));

    expect(screen.getByRole('textbox')).not.toHaveValue('');
    expect(screen.getByText('6 slides ready')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start presentation/i })).toBeEnabled();
  });
});