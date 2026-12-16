/**
 * Viewer state with Mermaid mocked: navigation, error cards, grid selection, Settings and Export
 * dismissal, auto-hide overlay and pause behavior, and print readiness. Real rendering and print
 * output live in tests/browser/.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import mermaid from 'mermaid';
import { Viewer } from '../Viewer';
import type { Diagram } from '../../../types/diagram';

const diagrams: Diagram[] = [
  {
    id: 'slide-0',
    code: 'graph TD\n  A --> B',
    type: 'flowchart',
    title: 'First',
  },
  {
    id: 'slide-1',
    code: 'graph TD\n  broken',
    type: 'flowchart',
    title: 'Second',
  },
  {
    id: 'slide-2',
    code: '',
    type: 'image',
    src: '/missing.png',
    alt: 'Missing',
    title: 'Third',
  },
];

const renderViewer = async (onBackToEditor = vi.fn()) => {
  const result = render(
    <Viewer diagrams={diagrams} onBackToEditor={onBackToEditor} />
  );
  await waitFor(() =>
    expect(document.querySelector('.slide-svg svg')).not.toBeNull()
  );
  return result;
};

describe('Viewer', () => {
  beforeEach(() => {
    vi.mocked(mermaid.render).mockImplementation(async (id, code) => {
      if (code.includes('broken')) {
        throw new Error('Parse error on line 2');
      }
      return {
        svg: `<svg id="${id}"><text>ok</text></svg>`,
        diagramType: 'flowchart',
      };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the current slide and moves with the header controls and keys', async () => {
    await renderViewer();

    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument();

    fireEvent.click(screen.getByTitle(/Next slide/));
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument();
    expect(
      await screen.findByText('Parse error on line 2')
    ).toBeInTheDocument();
    expect(screen.getByText(/graph TD\s+broken/)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'End' });
    expect(screen.getByRole('heading', { name: 'Third' })).toBeInTheDocument();
    fireEvent.error(screen.getByAltText('Missing'));
    expect(screen.getByText('Error loading image')).toBeInTheDocument();
    expect(screen.getByText('/missing.png')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('opens a slide from the grid with the keyboard-operable card', async () => {
    await renderViewer();

    fireEvent.click(screen.getByRole('button', { name: /grid/i }));
    const third = screen
      .getAllByRole('button')
      .find((button) => button.textContent?.startsWith('Third'));
    expect(third).toBeDefined();
    fireEvent.click(third as HTMLElement);

    expect(screen.getByRole('heading', { name: 'Third' })).toBeInTheDocument();
  });

  it('closes the export menu with Escape or outside pointerdown without leaving the viewer', async () => {
    const onBackToEditor = vi.fn();
    await renderViewer(onBackToEditor);

    fireEvent.click(screen.getByRole('button', { name: 'Export PDF / PPTX' }));
    const menu = screen.getByRole('menu', { name: 'Export deck' });
    fireEvent.keyDown(within(menu).getByRole('menuitem', { name: /PDF/ }), {
      key: 'Escape',
    });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(onBackToEditor).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Export PDF / PPTX' }));
    expect(screen.getByRole('menu', { name: 'Export deck' })).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole('main'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes the settings panel with Escape without leaving the viewer', async () => {
    const onBackToEditor = vi.fn();
    await renderViewer(onBackToEditor);

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByText('Auto-hide Header')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByText('Auto-hide Header')).not.toBeInTheDocument();
    expect(onBackToEditor).not.toHaveBeenCalled();
  });

  it('overlays and auto-hides the header after inactivity, pausing while Settings is open', async () => {
    await renderViewer();
    vi.useFakeTimers();

    const header = screen.getByRole('banner');
    expect(header.className).not.toContain('absolute');

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Auto-hide Header' }));
    expect(header.className).toContain('absolute');

    // Auto-hide stays paused while Settings remains open.
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(header.className).not.toContain('-translate-y-full');

    // Once Settings closes, 2 seconds of idle hides the header and activity brings it back.
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(header.className).toContain('-translate-y-full');

    act(() => {
      fireEvent.mouseMove(document);
    });
    expect(header.className).not.toContain('-translate-y-full');
  });

  it('prints only after every slide in the print deck has settled', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await renderViewer();

    fireEvent.click(screen.getByRole('button', { name: 'Export PDF / PPTX' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /PDF/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Preparing PDF...');

    const deck = document.querySelector('.print-deck');
    expect(deck).not.toBeNull();
    expect(deck?.querySelectorAll('.print-slide')).toHaveLength(3);
    expect(print).not.toHaveBeenCalled();

    const image = deck?.querySelector('img');
    expect(image).not.toBeNull();
    fireEvent.error(image as HTMLImageElement);

    await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
    expect(deck).toHaveAttribute('data-print-ready', 'true');

    act(() => {
      window.dispatchEvent(new Event('afterprint'));
    });
    expect(document.querySelector('.print-deck')).toBeNull();
  });

  it('sets referrerPolicy="no-referrer" on rendered image slides in viewer, grid, and print views', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await renderViewer();

    fireEvent.keyDown(window, { key: 'End' });
    expect(screen.getByAltText('Missing')).toHaveAttribute(
      'referrerpolicy',
      'no-referrer'
    );

    fireEvent.click(screen.getByRole('button', { name: /grid/i }));
    await waitFor(() =>
      expect(document.querySelectorAll('.slide-diagram[data-slide-state="loading"]')).toHaveLength(0)
    );
    expect(screen.getByAltText('Missing')).toHaveAttribute(
      'referrerpolicy',
      'no-referrer'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Export PDF / PPTX' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /PDF/ }));
    const printImage = document.querySelector('.print-deck img');
    expect(printImage).not.toBeNull();
    expect(printImage).toHaveAttribute('referrerpolicy', 'no-referrer');
    fireEvent.error(printImage as HTMLImageElement);
    await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
  });
});
