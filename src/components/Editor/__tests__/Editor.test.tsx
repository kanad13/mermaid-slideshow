/**
 * Editor state, legal and privacy dialogs, and landing-page copy alignment with ADR-080.
 */
import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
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

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# One\n\n```mermaid\ngraph TD\n  A --> B\n```\n' },
    });
    await settle();

    expect(
      vi.mocked(parseMermaidDiagrams).mock.calls.length
    ).toBeLessThanOrEqual(1);
  });

  it('starts the presentation with the slides parsed from the current text', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# One\n\n```mermaid\ngraph TD\n  A --> B\n```\n' },
    });
    fireEvent.click(screen.getByRole('button', { name: /start presentation/i }));

    expect(onViewDiagrams).toHaveBeenCalledWith([
      expect.objectContaining({ title: 'One', type: 'flowchart' }),
    ]);
  });

  it('explains why a presentation cannot start when no slides were found', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Plain prose only' },
    });

    expect(
      screen.getByText(/no mermaid diagrams or images found/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start presentation/i })
    ).toBeDisabled();
    expect(onViewDiagrams).not.toHaveBeenCalled();
  });

  it('hides Clear when empty and clears stale slides together with the text', async () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    expect(screen.queryByRole('button', { name: /^clear$/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# One\n\n```mermaid\ngraph TD\n  A --> B\n```\n' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^clear$/i }));

    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.queryByRole('button', { name: /^clear$/i })).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /start presentation/i })
    ).toBeDisabled();
  });

  it('shows an error when a non-Markdown file is chosen', async () => {
    const { container } = renderControlledEditor();
    const input = container.querySelector('#fileInput');
    if (!input) {
      throw new Error('file input not rendered');
    }

    fireEvent.change(input, {
      target: {
        files: [new File(['binary'], 'photo.png', { type: 'image/png' })],
      },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/markdown/i);
  });

  it('loads a valid Markdown file via file input and drag-and-drop with drop banner feedback', async () => {
    const { container } = renderControlledEditor();
    const input = container.querySelector('#fileInput');
    if (!input) {
      throw new Error('file input not rendered');
    }

    const selectedDeck = '# Selected\n\n```mermaid\ngraph TD\n  A --> B\n```\n';
    fireEvent.change(input, {
      target: {
        files: [new File([selectedDeck], 'deck.md', { type: 'text/markdown' })],
      },
    });
    expect(await screen.findByText('1 slide ready')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue(selectedDeck);

    const dropZone = input.parentElement as HTMLElement;
    fireEvent.dragOver(dropZone);
    expect(screen.getByText(/drop your markdown file to load it/i)).toBeInTheDocument();

    fireEvent.dragLeave(dropZone);
    expect(
      screen.queryByText(/drop your markdown file to load it/i)
    ).not.toBeInTheDocument();

    const droppedDeck = '# Dropped\n\n```mermaid\ngraph LR\n  X --> Y\n```\n';
    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [new File([droppedDeck], 'dropped.md', { type: 'text/markdown' })],
      },
    });
    await waitFor(() =>
      expect(screen.getByRole('textbox')).toHaveValue(droppedDeck)
    );
  });

  it('opens the Privacy Notice as a React dialog with accurate disclosures and closes on Escape', () => {
    renderControlledEditor();

    fireEvent.click(screen.getByRole('button', { name: 'Privacy Notice' }));

    const dialog = screen.getByRole('dialog', { name: 'Privacy Notice' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).not.toHaveTextContent('## Privacy Policy');
    expect(dialog).toHaveTextContent(/We hold no user data/i);
    expect(dialog).toHaveTextContent(/Cloudflare/i);
    expect(dialog).not.toHaveTextContent(/GitHub Pages/i);
    expect(dialog).toHaveTextContent(/remote image/i);
    expect(dialog).toHaveTextContent(/we never see them/i);
    expect(dialog).toHaveTextContent(/PDF and PowerPoint/i);
    expect(dialog).toHaveTextContent(/GitHub Issues/i);
    expect(dialog).not.toHaveTextContent(/Last updated/i);
    expect(dialog).not.toHaveTextContent(/kunal\.pathak13@gmail\.com/i);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the Legal Notice as a React dialog with GitHub Issues contact and closes on Escape, button, or backdrop', () => {
    renderControlledEditor();

    const trigger = screen.getByRole('button', { name: 'Legal Notice' });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Legal Notice' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveTextContent(/Kunal Pathak/i);
    expect(dialog).toHaveTextContent(/non-commercial, open-source/i);
    expect(dialog).not.toHaveTextContent(/Last updated/i);
    expect(dialog).toHaveTextContent(/GitHub Issues/i);
    expect(dialog).not.toHaveTextContent(/kunal\.pathak13@gmail\.com/i);

    const issuesLink = screen.getByRole('link', { name: 'GitHub Issues' });
    expect(issuesLink).toHaveAttribute(
      'href',
      'https://github.com/kanad13/mermaid-slideshow/issues'
    );
    expect(issuesLink).toHaveAttribute('target', '_blank');
    expect(issuesLink).toHaveAttribute('rel', 'noopener noreferrer');

    const licensesLink = screen.getByRole('link', { name: 'THIRD-PARTY-LICENSES.txt' });
    expect(licensesLink).toHaveAttribute('href', 'THIRD-PARTY-LICENSES.txt');
    expect(licensesLink).toHaveAttribute('target', '_blank');
    expect(licensesLink).toHaveAttribute('rel', 'noopener noreferrer');

    const maintainerLinks = screen.getAllByRole('link', { name: 'Kunal Pathak' });
    expect(maintainerLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of maintainerLinks) {
      expect(link).toHaveAttribute('href', 'https://www.kunal-pathak.com/');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    // Clicking inside the dialog keeps it open; clicking the backdrop closes it.
    fireEvent.click(dialog);
    expect(screen.getByRole('dialog', { name: 'Legal Notice' })).toBeInTheDocument();
    fireEvent.click(dialog.parentElement as HTMLElement);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);

    // Close button closes the dialog and restores focus to the opener.
    fireEvent.click(trigger);
    const closeButton = screen.getByRole('button', { name: 'Close dialog' });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.click(closeButton);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);

    // Escape closes the dialog and restores focus to the opener.
    fireEvent.click(trigger);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps landing-page privacy wording aligned with ADR-080 and separates offline channels from the three VS Code extensions', () => {
    const { container } = renderControlledEditor();

    expect(screen.queryByText(/upload markdown/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/no analytics or data collection/i)
    ).not.toBeInTheDocument();
    expect(screen.getByText(/no login, no tracking/i)).toBeInTheDocument();

    const offlineSection = container.querySelector('#run-offline');
    const vscodeSection = container.querySelector('#vscode-extensions');
    expect(offlineSection).not.toBeNull();
    expect(vscodeSection).not.toBeNull();
    expect(offlineSection?.querySelector('pre')).toBeNull();
    expect(offlineSection?.textContent).not.toMatch(/Lightweight Markdown Preview|Mermaid Slideshow/i);

    expect(
      screen.getByRole('link', { name: /download offline package/i })
    ).toHaveAttribute(
      'href',
      'https://github.com/kanad13/mermaid-slideshow/releases/latest'
    );
    expect(
      screen.getByRole('link', { name: /docker image/i })
    ).toHaveAttribute(
      'href',
      'https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow'
    );
    expect(
      screen.getByRole('link', { name: /offline zip guide/i })
    ).toHaveAttribute('href', 'guides/offline-and-docker/#option-1-offline-zip-package');
    expect(
      screen.getByRole('link', { name: /docker guide/i })
    ).toHaveAttribute('href', 'guides/offline-and-docker/#option-2-non-root-docker-container');

    // Every guide link on the landing page opens in a new tab so exploring docs never wipes unsaved Markdown.
    const guideLinks = [...container.querySelectorAll<HTMLAnchorElement>('a[href*="guides/"]')];
    expect(guideLinks.length).toBeGreaterThanOrEqual(10);
    for (const link of guideLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    expect(
      screen.getByRole('link', { name: 'Lightweight Markdown Preview' })
    ).toHaveAttribute(
      'href',
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.lightweight-markdown-preview'
    );
    expect(
      screen.getByRole('link', { name: 'Lightweight Markdown Preview on Open VSX' })
    ).toHaveAttribute(
      'href',
      'https://open-vsx.org/extension/KunalPathak/lightweight-markdown-preview'
    );
    expect(
      screen.getByRole('link', { name: 'Mermaid Slideshow' })
    ).toHaveAttribute(
      'href',
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow'
    );
    expect(
      screen.getByRole('link', { name: 'Mermaid Slideshow on Open VSX' })
    ).toHaveAttribute(
      'href',
      'https://open-vsx.org/extension/KunalPathak/mermaid-slideshow'
    );
    expect(
      screen.getByRole('link', { name: 'Markdown Presentation Tool' })
    ).toHaveAttribute(
      'href',
      'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool'
    );
    expect(
      screen.getByRole('link', { name: 'Markdown Presentation Tool on Open VSX' })
    ).toHaveAttribute(
      'href',
      'https://open-vsx.org/extension/KunalPathak/markdown-presentation-tool'
    );
  });

  it('launches the 6-slide benefit-driven sample presentation in one click from Try Demo', () => {
    const onViewDiagrams = vi.fn();
    renderControlledEditor(onViewDiagrams);

    fireEvent.click(screen.getByRole('button', { name: /try demo/i }));

    expect(onViewDiagrams).toHaveBeenCalledTimes(1);
    const slides = onViewDiagrams.mock.calls[0][0] as Diagram[];
    expect(slides).toHaveLength(6);
    expect(slides.map((slide) => slide.type)).toEqual([
      'flowchart',
      'sequence',
      'image',
      'mindmap',
      'git',
      'flowchart',
    ]);
    expect(slides[2].src).toBe('examples/assets/nasa-vr-workstation.jpg');
  });

  it('renders the visual showcase, unified features, FAQ, and author sections without competitor dunking', () => {
    renderControlledEditor();

    expect(screen.getByAltText(/full-screen viewer/i)).toHaveAttribute(
      'src',
      'previews/viewer-light.png'
    );
    expect(screen.getByAltText(/grid overview/i)).toHaveAttribute(
      'src',
      'previews/grid-light.png'
    );
    expect(
      screen.getByRole('heading', {
        name: /built for fast, private mermaid presentations/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /frequently asked questions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/does this app upload or store my markdown/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /built by kunal pathak/i })
    ).toBeInTheDocument();

    const websiteLink = screen.getByRole('link', { name: /kunal-pathak\.com/i });
    expect(websiteLink).toHaveAttribute('href', 'https://www.kunal-pathak.com/');
    expect(websiteLink).toHaveAttribute('target', '_blank');
    expect(websiteLink).toHaveAttribute('rel', 'noopener noreferrer');

    const blogLink = screen.getByRole('link', { name: /technical blog/i });
    expect(blogLink).toHaveAttribute('href', 'https://www.kunal-pathak.com/blog/');
    expect(blogLink).toHaveAttribute('target', '_blank');
    expect(blogLink).toHaveAttribute('rel', 'noopener noreferrer');

    const writeupLink = screen.getByRole('link', { name: /project write-up/i });
    expect(writeupLink).toHaveAttribute(
      'href',
      'https://www.kunal-pathak.com/blog/mermaid-slides-pdf-powerpoint-mermaid-12/'
    );
    expect(writeupLink).toHaveAttribute('target', '_blank');
    expect(writeupLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows the ready slide count as Markdown is loaded and cleared', () => {
    renderControlledEditor();

    expect(screen.queryByText(/slides? ready/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# One\n\n```mermaid\ngraph TD\n  A --> B\n```\n' },
    });
    expect(screen.getByText('1 slide ready')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /try demo/i }));
    expect(screen.getByText('6 slides ready')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^clear$/i }));
    expect(screen.queryByText(/slides? ready/i)).not.toBeInTheDocument();
  });
});
