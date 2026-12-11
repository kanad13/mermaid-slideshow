/**
 * Renders the drag-and-drop container for Markdown files with clear light and dark drag states.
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
      className={`rounded-xl border-2 border-dashed p-5 transition-colors ${
        isDragging
          ? 'border-blue-500 bg-blue-50/80 dark:border-blue-400 dark:bg-blue-950/40'
          : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600'
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="space-y-4">
        {isDragging && (
          <p className="text-center text-sm font-medium text-blue-700 dark:text-blue-300">
            Drop your Markdown file here
          </p>
        )}

        {children}
      </div>
    </div>
  );
};
