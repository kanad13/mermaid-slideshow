import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SettingsPanel } from '../SettingsPanel';

describe('SettingsPanel', () => {
  const defaultProps = {
    autoHideEnabled: false,
    onAutoHideToggle: vi.fn(),
    showTitles: true,
    onShowTitlesToggle: vi.fn()
  };

  it('should render settings button', () => {
    render(<SettingsPanel {...defaultProps} />);
    
    const settingsButton = screen.getByRole('button', { name: 'Settings' });
    expect(settingsButton).toBeInTheDocument();
  });

  it('should toggle auto-hide setting', () => {
    const onAutoHideToggleMock = vi.fn();
    
    render(
      <SettingsPanel 
        {...defaultProps} 
        onAutoHideToggle={onAutoHideToggleMock}
      />
    );

    // Open settings panel
    const settingsButton = screen.getByRole('button', { name: 'Settings' });
    fireEvent.click(settingsButton);

    // Find the auto-hide toggle by test id
    const autoHideToggleButton = screen.getByTestId('auto-hide-toggle');
    fireEvent.click(autoHideToggleButton);
    
    expect(onAutoHideToggleMock).toHaveBeenCalledWith(true);
  });

  it('should show about button', () => {
    render(<SettingsPanel {...defaultProps} />);

    // Open settings panel
    const settingsButton = screen.getByRole('button', { name: 'Settings' });
    fireEvent.click(settingsButton);

    // Check for about button
    const aboutButton = screen.getByText('About Mermaid Slides');
    expect(aboutButton).toBeInTheDocument();
  });

});