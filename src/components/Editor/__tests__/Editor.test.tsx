/**
 * Editor state: slides derive once from the text, the no-slides state disables Start, and a rejected
 * file shows an alert.
 */
import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Editor } from '../Editor';
import { parseMermaidDiagrams } from '../../../utils/mermaidParser';
import type { Diagram } from '../../../types/diagram';

vi.mock('../../../utils/mermaidParser', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../utils/mermaidParser')>();
  return {
    ...actual,
    parseMermaidDiagrams: vi.fn(actual.parseMermaidDiagrams),
  };
});

const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 50)));

const renderControlledEditor = (
  onViewDiagrams: (_diagrams: Diagram[]) => void = vi.fn()
) => {
  const ControlledEditor = () => {
    const [markdownText, setMarkdownText] = useState('');
    return (
      <Editor
        markdownText={markdownText}
        onMarkdownChange={setMarkdownText}
        onViewDiagrams={onViewDiagrams}
      />
    );
  };
  return render(<ControlledEditor />);
};

describe('Editor', () => {
  beforeEach(() => {
    vi.mocked(parseMermaidDiagrams).mockClear();
  });

  it('parses loaded Markdown once instead of on every render', async () => {
    renderControlledEditor();

    fireEvent.click(screen.getByRole('button', { name: /load sample/i }));
    await settle();

    expect(
      vi.mocked(parseMermaidDiagrams).mock.calls.length
    ).toBeLessThanOrEqual(1);
  });

  it('starts the slideshow with the slides parsed from the current text', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# One\n\n```mermaid\ngraph TD\n  A --> B\n```\n' },
    });
    fireEvent.click(screen.getByRole('button', { name: /start slideshow/i }));

    expect(onViewDiagrams).toHaveBeenCalledWith([
      expect.objectContaining({ title: 'One', type: 'flowchart' }),
    ]);
  });

  it('explains why a slideshow cannot start when no slides were found', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Plain prose only' },
    });

    expect(
      screen.getByText(/no mermaid diagrams or images found/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start slideshow/i })
    ).toBeDisabled();
    expect(onViewDiagrams).not.toHaveBeenCalled();
  });

  it('clears stale slides together with the text', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.click(screen.getByRole('button', { name: /load sample/i }));
    fireEvent.click(screen.getByRole('button', { name: /clear input/i }));

    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(
      screen.getByRole('button', { name: /start slideshow/i })
    ).toBeDisabled();
  });

  it('shows an error when a non-Markdown file is chosen', async () => {
    const { container } = renderControlledEditor();
    const input = container.querySelector('input[type="file"]');
    if (!input) {
      throw new Error('file input not rendered');
    }

    fireEvent.change(input, {
      target: {
        files: [new File(['binary'], 'photo.png', { type: 'image/png' })],
      },
    });
    await settle();

    expect(screen.getByRole('alert')).toHaveTextContent(/markdown/i);
  });
});
