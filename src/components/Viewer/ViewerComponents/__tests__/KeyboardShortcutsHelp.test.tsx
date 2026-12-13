/**
 * Verifies the viewer keyboard shortcut hint renders once on entry and fades out after 3 seconds
 * without re-appearing during presentation updates.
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

  it('renders navigation hints once on entry and stays hidden after 3 seconds', () => {
    const { rerender } = render(<KeyboardShortcutsHelp />);

    const hint = screen.getByText('← → ↑ ↓ · Home / End · ESC Exit');
    expect(hint).toHaveClass('opacity-100');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(hint).toHaveClass('opacity-0');

    rerender(<KeyboardShortcutsHelp />);
    expect(hint).toHaveClass('opacity-0');
  });
});
