/**
 * Returns from the viewer to the editor with the loaded text intact.
 */
import { ArrowLeft } from 'lucide-react';
import type { BackButtonProps } from '../../../types/components';

export const BackButton = ({ onBackToEditor }: BackButtonProps) => {
  return (
    <button
      type="button"
      onClick={onBackToEditor}
      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      <span>Back to Editor</span>
    </button>
  );
};
