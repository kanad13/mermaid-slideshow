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

  it('applies light and dark theme styles', () => {
    render(<KeyboardShortcutsHelp />);

    const hint = screen.getByText('← → ↑ ↓ Navigate • ESC Exit');
    expect(hint).toHaveClass(
      'bg-white/90',
      'border-slate-200',
      'text-slate-600',
      'dark:bg-slate-900/90',
      'dark:border-slate-700',
      'dark:text-slate-300'
    );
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