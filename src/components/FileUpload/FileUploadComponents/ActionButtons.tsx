/**
 * Renders the top toolbar of the unified workspace: file picker, sample loader, clear control,
 * ready slide count, and the primary Start Slideshow action.
 */
import { BookOpen, FolderOpen, Play, Trash2 } from 'lucide-react';
import type { FileUploadActionButtonsProps } from '../../../types/components';

export const ActionButtons = ({
  onLoadSample,
  onViewDiagrams,
  onClear,
  hasMarkdown,
  hasSlides,
  slideCount = 0,
}: FileUploadActionButtonsProps) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="fileInput"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-100 focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <FolderOpen size={15} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Choose File</span>
        </label>

        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <BookOpen size={15} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Load Sample</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasMarkdown}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            hasMarkdown
              ? 'text-slate-600 hover:bg-red-50 hover:text-red-700 dark:text-slate-300 dark:hover:bg-red-950/50 dark:hover:text-red-300'
              : 'cursor-not-allowed text-slate-400 dark:text-slate-600'
          }`}
        >
          <Trash2 size={14} aria-hidden="true" />
          <span>Clear Input</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        {hasSlides && slideCount > 0 ? (
          <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400">
            {slideCount} {slideCount === 1 ? 'slide' : 'slides'} ready
          </span>
        ) : (
          <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
            Drop a .md file anywhere
          </span>
        )}
        <button
          type="button"
          onClick={onViewDiagrams}
          disabled={!hasSlides}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            hasSlides
              ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500'
              : 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
          }`}
        >
          <Play size={14} aria-hidden="true" />
          <span>Start Slideshow</span>
        </button>
      </div>
    </div>
  );
};
