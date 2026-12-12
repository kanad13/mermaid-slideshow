/**
 * Shows a brief keyboard-navigation hint pill on slide entry and hides it after 3 seconds.
 */
import { useState, useEffect } from 'react';

interface KeyboardShortcutsHelpProps {
  currentIndex?: number;
}

export const KeyboardShortcutsHelp = ({ currentIndex }: KeyboardShortcutsHelpProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentIndex]);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div
        className={`rounded-lg border border-slate-300 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-sm transition-all duration-500 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 ${
          isVisible
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-2 opacity-0'
        }`}
      >
        ← → ↑ ↓ · Home / End · ESC Exit
      </div>
    </div>
  );
};
