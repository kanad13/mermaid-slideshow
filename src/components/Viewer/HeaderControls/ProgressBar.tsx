/**
 * Displays slideshow progress as a horizontal bar and percentage below the viewer header controls.
 */
import type { ProgressBarProps } from '../../../types/components';

export const ProgressBar = ({ currentIndex, totalDiagrams }: ProgressBarProps) => {
  const progressPercentage = ((currentIndex + 1) / totalDiagrams) * 100;

  return (
    <div className="px-6 pb-2.5">
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300 ease-out dark:from-blue-500 dark:to-indigo-400"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <span className="min-w-[40px] text-right text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
          {Math.round(progressPercentage)}%
        </span>
      </div>
    </div>
  );
};
