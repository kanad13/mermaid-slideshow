/**
 * Holds the start-screen file-loading and presentation controls. Start Slideshow stays disabled
 * until the Markdown yields at least one slide, and displays the ready slide count when available.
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
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          htmlFor="fileInput"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-100 focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <FolderOpen size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Choose File</span>
        </label>

        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <BookOpen size={16} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Load Sample</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasMarkdown}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            hasMarkdown
              ? 'border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-red-900/80 dark:hover:bg-red-950/40 dark:hover:text-red-300'
              : 'cursor-not-allowed border border-transparent text-slate-400 dark:text-slate-600'
          }`}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Clear Input</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {hasSlides && slideCount > 0 && (
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {slideCount} {slideCount === 1 ? 'slide' : 'slides'} ready
          </span>
        )}
        <button
          type="button"
          onClick={onViewDiagrams}
          disabled={!hasSlides}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            hasSlides
              ? 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500'
              : 'cursor-not-allowed bg-slate-200 text-slate-400 shadow-none dark:bg-slate-800 dark:text-slate-500'
          }`}
        >
          <Play size={16} aria-hidden="true" />
          <span>Start Slideshow</span>
        </button>
      </div>
    </div>
  );
};
