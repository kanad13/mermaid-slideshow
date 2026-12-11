/**
 * Toggles viewer preferences (auto-hide header, slide titles), whose values live only in the Viewer's
 * React state. The app persists no settings, by the data-handling constraint in docs/DECISIONS.md.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Settings, X, Eye, EyeOff, Info, Type } from 'lucide-react';

interface SettingsPanelProps {
  autoHideEnabled: boolean;
  onAutoHideToggle: (_enabled: boolean) => void;
  showTitles: boolean;
  onShowTitlesToggle: (_enabled: boolean) => void;
  onOpenChange?: (_isOpen: boolean) => void;
}

export const SettingsPanel = ({
  autoHideEnabled,
  onAutoHideToggle,
  showTitles,
  onShowTitlesToggle,
  onOpenChange
}: SettingsPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const showTitlesLabelId = useId();
  const autoHideLabelId = useId();

  const updateOpen = useCallback(
    (nextOpen: boolean, restoreFocus = false) => {
      setIsOpen(nextOpen);
      onOpenChange?.(nextOpen);
      if (!nextOpen && restoreFocus) {
        triggerRef.current?.focus();
      }
    },
    [onOpenChange]
  );

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    // Capture phase intercepts Escape before useKeyboardNavigation's window listener exits the viewer.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        updateOpen(false, true);
      }
    };
    // Document pointerdown dismisses the popover even when an ancestor transform clips fixed layers.
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        updateOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, updateOpen]);

  const handleAbout = () => {
    window.open('https://github.com/kanad13/mermaid-slideshow', '_blank', 'noopener,noreferrer');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => updateOpen(!isOpen)}
        aria-label="Settings"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="flex items-center justify-center w-10 h-10 rounded-lg border transition-colors border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700"
        title="Settings"
      >
        <Settings size={16} className="text-gray-500" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Settings"
          className="absolute right-0 top-full mt-2 w-80 rounded-lg border shadow-lg z-20 border-gray-200 bg-white"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <h3 className="text-sm font-medium text-gray-900">
              Settings
            </h3>
            <button
              type="button"
              aria-label="Close settings"
              onClick={() => updateOpen(false, true)}
              className="p-1 rounded hover:bg-gray-100 text-gray-500"
            >
              <X size={14} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Type size={16} className="text-gray-500" />
                  <span
                    id={showTitlesLabelId}
                    className="text-sm font-medium text-gray-900"
                  >
                    Show Titles
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showTitles}
                  aria-labelledby={showTitlesLabelId}
                  onClick={() => onShowTitlesToggle(!showTitles)}
                  data-testid="show-titles-toggle"
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    showTitles
                      ? 'bg-blue-600'
                      : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      showTitles ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs mt-1 text-gray-500">
                Display markdown headers as titles above diagrams and images
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {autoHideEnabled ? (
                    <EyeOff size={16} className="text-gray-500" />
                  ) : (
                    <Eye size={16} className="text-gray-500" />
                  )}
                  <span
                    id={autoHideLabelId}
                    className="text-sm font-medium text-gray-900"
                  >
                    Auto-hide Header
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoHideEnabled}
                  aria-labelledby={autoHideLabelId}
                  onClick={() => onAutoHideToggle(!autoHideEnabled)}
                  data-testid="auto-hide-toggle"
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                    autoHideEnabled
                      ? 'bg-blue-600'
                      : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      autoHideEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs mt-1 text-gray-500">
                Header will hide after 2 seconds of inactivity
              </p>
            </div>

            <div className="pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={handleAbout}
                className="flex items-center space-x-2 w-full px-3 py-2 text-sm rounded-md transition-colors text-gray-700 hover:bg-gray-100"
              >
                <Info size={16} />
                <span>About Mermaid Slides</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};