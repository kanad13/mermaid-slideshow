/**
 * Wraps the unified Markdown workspace as a full-surface drag-and-drop target so dropping a `.md`
 * or `.markdown` file anywhere on the editor loads it immediately.
 */
import type { DropZoneProps } from '../../../types/components';

export const DropZone = ({
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  children,
}: DropZoneProps) => {
  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/20 dark:bg-slate-900 ${
        isDragging
          ? 'border-blue-500 ring-2 ring-blue-500/30 dark:border-blue-400'
          : 'border-slate-200 dark:border-slate-800'
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {isDragging && (
        <div className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-center text-xs font-medium text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-300">
          Drop your Markdown file to load it
        </div>
      )}

      {children}
    </div>
  );
};
