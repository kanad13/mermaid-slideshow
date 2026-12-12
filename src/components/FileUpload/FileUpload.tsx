/**
 * Unified Markdown workspace drop zone, hidden file picker, action toolbar, and child editor canvas.
 * Errors propagate to the caller's onFileError handler so the editor announces them inline.
 */
import type { ChangeEvent, DragEvent, ReactNode } from 'react';
import { useFileHandler } from '../../hooks/useFileHandler';
import { ActionButtons } from './ActionButtons';

interface FileUploadProps {
  onFileLoad: (content: string, name: string) => void;
  onFileError: (message: string) => void;
  onLoadSample: () => void;
  onViewDiagrams: () => void;
  onClear: () => void;
  hasMarkdown: boolean;
  hasSlides: boolean;
  slideCount?: number;
  children?: ReactNode;
}

export const FileUpload = ({
  onFileLoad,
  onFileError,
  onLoadSample,
  onViewDiagrams,
  onClear,
  hasMarkdown,
  hasSlides,
  slideCount,
  children,
}: FileUploadProps) => {
  const { isDragging, handleFileSelect, handleDragEvents } = useFileHandler();

  const onFileSelect = (event: ChangeEvent<HTMLInputElement>): void => {
    handleFileSelect(event, onFileLoad, onFileError);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    handleDragEvents.onDrop(event, onFileLoad, onFileError);
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/20 dark:bg-slate-900 ${
        isDragging
          ? 'border-blue-500 ring-2 ring-blue-500/30 dark:border-blue-400'
          : 'border-slate-200 dark:border-slate-800'
      }`}
      onDragOver={handleDragEvents.onDragOver}
      onDragLeave={handleDragEvents.onDragLeave}
      onDrop={onDrop}
    >
      {isDragging && (
        <div className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-center text-xs font-medium text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-300">
          Drop your Markdown file to load it
        </div>
      )}

      <input
        type="file"
        accept=".md,.markdown"
        onChange={onFileSelect}
        className="hidden"
        id="fileInput"
      />

      <ActionButtons
        onLoadSample={onLoadSample}
        onViewDiagrams={onViewDiagrams}
        onClear={onClear}
        hasMarkdown={hasMarkdown}
        hasSlides={hasSlides}
        slideCount={slideCount}
      />

      {children}
    </div>
  );
};
