/**
 * Toggles viewer preferences (auto-hide header, slide titles), whose values live only in the Viewer's
 * React state. The app persists no settings, by the data-handling constraint in docs/DECISIONS.md.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Settings, X, Eye, EyeOff, ExternalLink, Type } from 'lucide-react';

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
  onOpenChange,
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
    window.open(
      'https://github.com/kanad13/mermaid-slideshow',
      '_blank',
      'noopener,noreferrer'
    );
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
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        title="Settings"
      >
        <Settings size={16} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Settings"
          className="absolute right-0 top-full z-30 mt-11 w-80 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Settings
            </h3>
            <button
              type="button"
              aria-label="Close settings"
              onClick={() => updateOpen(false, true)}
              className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Type size={16} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  <span
                    id={showTitlesLabelId}
                    className="text-sm font-medium text-slate-900 dark:text-slate-100"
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
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    showTitles ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      showTitles ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Display Markdown headings as titles above diagrams and images
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {autoHideEnabled ? (
                    <EyeOff size={16} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  ) : (
                    <Eye size={16} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  )}
                  <span
                    id={autoHideLabelId}
                    className="text-sm font-medium text-slate-900 dark:text-slate-100"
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
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    autoHideEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      autoHideEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Hide the header after 2 seconds of inactivity
              </p>
            </div>

            <div className="border-t border-slate-200 pt-2 dark:border-slate-800">
              <button
                type="button"
                onClick={handleAbout}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <span>GitHub Repository</span>
                <ExternalLink size={14} aria-hidden="true" className="text-slate-400 dark:text-slate-500" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
