/**
 * Controlled Markdown editor input with an explicit label and native dark-mode styling.
 */
import { useId } from 'react';
import type { MarkdownTextareaProps } from '../../../types/components';

export const MarkdownTextarea = ({ markdownText, onTextChange }: MarkdownTextareaProps) => {
  const textareaId = useId();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor={textareaId}
          className="text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Markdown source
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Drop a `.md` file above or paste Markdown here — headings title the next diagram or image
        </span>
      </div>

      <textarea
        id={textareaId}
        value={markdownText}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Paste Markdown with ```mermaid blocks or ![alt](image) links..."
        className="h-44 w-full resize-y rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-sm text-slate-900 placeholder-slate-400 shadow-inner transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-400"
      />
    </div>
  );
};
