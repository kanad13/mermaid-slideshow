/**
 * Renders slide-stepping controls and the current slide counter in the viewer header.
 */
import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react';

interface HeaderNavigationProps {
  currentIndex: number;
  totalDiagrams: number;
  onPrevious: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
}

export const HeaderNavigation = ({
  currentIndex,
  totalDiagrams,
  onPrevious,
  onNext,
  onFirst,
  onLast,
}: HeaderNavigationProps) => {
  const isDisabled = totalDiagrams <= 1;
  const navButtonClass =
    'rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onFirst}
        disabled={isDisabled || currentIndex === 0}
        className={navButtonClass}
        aria-label="First diagram"
        title="First diagram (Home)"
      >
        <SkipBack size={18} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onPrevious}
        disabled={isDisabled || currentIndex === 0}
        className={navButtonClass}
        aria-label="Previous diagram"
        title="Previous diagram (← or ↑)"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>

      <div className="rounded-lg border border-slate-200 bg-slate-100/80 px-3.5 py-1.5 tabular-nums dark:border-slate-700 dark:bg-slate-800">
        <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {currentIndex + 1}
        </span>
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {' '}
          of {totalDiagrams}
        </span>
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={isDisabled || currentIndex === totalDiagrams - 1}
        className={navButtonClass}
        aria-label="Next diagram"
        title="Next diagram (→ or ↓)"
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onLast}
        disabled={isDisabled || currentIndex === totalDiagrams - 1}
        className={navButtonClass}
        aria-label="Last diagram"
        title="Last diagram (End)"
      >
        <SkipForward size={18} aria-hidden="true" />
      </button>
    </div>
  );
};
