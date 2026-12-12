/**
 * Verifies the viewer keyboard shortcut hint renders, auto-hides after 3 seconds, and reappears
 * when the slide index changes.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { KeyboardShortcutsHelp } from '../KeyboardShortcutsHelp';

describe('KeyboardShortcutsHelp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('renders navigation hints initially and auto-hides after 3 seconds', () => {
    render(<KeyboardShortcutsHelp currentIndex={0} />);

    const hint = screen.getByText('← → ↑ ↓ · Home / End · ESC Exit');
    expect(hint).toHaveClass('opacity-100');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(hint).toHaveClass('opacity-0');
  });

  it('reappears on slide change and auto-hides again after 3 seconds', () => {
    const { rerender } = render(<KeyboardShortcutsHelp currentIndex={0} />);
    const hint = screen.getByText('← → ↑ ↓ · Home / End · ESC Exit');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(hint).toHaveClass('opacity-0');

    rerender(<KeyboardShortcutsHelp currentIndex={1} />);
    expect(hint).toHaveClass('opacity-100');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(hint).toHaveClass('opacity-0');
  });
});
