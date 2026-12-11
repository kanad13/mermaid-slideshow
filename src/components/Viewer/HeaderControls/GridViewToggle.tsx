/**
 * Switches the viewer between single-slide presentation mode and the thumbnail grid overview.
 */
import { Grid } from 'lucide-react';
import type { GridViewToggleProps } from '../../../types/components';

export const GridViewToggle = ({ isGridView, onToggleGridView }: GridViewToggleProps) => {
  return (
    <button
      type="button"
      onClick={onToggleGridView}
      className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        isGridView
          ? 'border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500'
          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
      }`}
      title={isGridView ? 'Switch to single view' : 'Switch to grid view'}
    >
      <Grid size={16} aria-hidden="true" />
      <span>{isGridView ? 'Single' : 'Grid'}</span>
    </button>
  );
};
