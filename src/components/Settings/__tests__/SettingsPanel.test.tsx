/**
 * Verifies SettingsPanel trigger state, switch semantics, Escape/outside-click/close dismissal,
 * focus restoration, and the About repository link.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SettingsPanel } from '../SettingsPanel';

describe('SettingsPanel', () => {
  const defaultProps = {
    autoHideEnabled: false,
    onAutoHideToggle: vi.fn(),
    showTitles: true,
    onShowTitlesToggle: vi.fn(),
  };

  it('renders an accessible settings trigger with expanded state', () => {
    render(<SettingsPanel {...defaultProps} />);

    const trigger = screen.getByRole('button', { name: 'Settings' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
  });

  it('toggles Show Titles and Auto-hide Header via accessible switches', () => {
    const onShowTitlesToggle = vi.fn();
    const onAutoHideToggle = vi.fn();

    render(
      <SettingsPanel
        {...defaultProps}
        onShowTitlesToggle={onShowTitlesToggle}
        onAutoHideToggle={onAutoHideToggle}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    const showTitlesSwitch = screen.getByRole('switch', { name: 'Show Titles' });
    expect(showTitlesSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(showTitlesSwitch);
    expect(onShowTitlesToggle).toHaveBeenCalledWith(false);

    const autoHideSwitch = screen.getByRole('switch', { name: 'Auto-hide Header' });
    expect(autoHideSwitch).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(autoHideSwitch);
    expect(onAutoHideToggle).toHaveBeenCalledWith(true);
  });

  it('closes via the close button, Escape, and outside pointerdown while notifying onOpenChange', () => {
    const onOpenChange = vi.fn();
    render(<SettingsPanel {...defaultProps} onOpenChange={onOpenChange} />);

    const trigger = screen.getByRole('button', { name: 'Settings' });

    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(trigger);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the repository link from About Mermaid Slides', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<SettingsPanel {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'About Mermaid Slides' }));

    expect(openSpy).toHaveBeenCalledWith(
      'https://github.com/kanad13/mermaid-slideshow',
      '_blank',
      'noopener,noreferrer'
    );
    openSpy.mockRestore();
  });
});