/**
 * Verifies the viewer keyboard shortcut hint renders, styles cleanly, and auto-hides after 3s.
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

  it('renders navigation hints initially', () => {
    render(<KeyboardShortcutsHelp />);

    expect(screen.getByText('← → ↑ ↓ Navigate • ESC Exit')).toBeInTheDocument();
  });

  it('applies light mode styles correctly', () => {
    render(<KeyboardShortcutsHelp />);

    const hint = screen.getByText('← → ↑ ↓ Navigate • ESC Exit');
    expect(hint).toHaveClass('bg-white/80', 'border-gray-200', 'text-gray-600');
  });

  it('auto-hides after 3 seconds', () => {
    render(<KeyboardShortcutsHelp />);

    expect(screen.getByText('← → ↑ ↓ Navigate • ESC Exit')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const hint = screen.getByText('← → ↑ ↓ Navigate • ESC Exit');
    expect(hint).toHaveClass('opacity-0');
  });

  it('has smooth transition classes', () => {
    render(<KeyboardShortcutsHelp />);

    const hint = screen.getByText('← → ↑ ↓ Navigate • ESC Exit');
    expect(hint).toHaveClass('transition-all', 'duration-500');
  });
});