/**
 * Controlled Markdown editor surface embedded inside the unified workspace card, with a screen-
 * reader label and a single-line syntax/privacy footer bar.
 */
import { useId } from 'react';

interface MarkdownTextareaProps {
  markdownText: string;
  onTextChange: (value: string) => void;
}

export const MarkdownTextarea = ({
  markdownText,
  onTextChange,
}: MarkdownTextareaProps) => {
  const textareaId = useId();

  return (
    <div>
      <label htmlFor={textareaId} className="sr-only">
        Markdown source
      </label>
      <textarea
        id={textareaId}
        value={markdownText}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Paste Markdown with fenced Mermaid diagrams or image links, or drop a .md file here..."
        className="block h-56 w-full resize-y border-0 bg-white p-4 font-mono text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:outline-none dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder-slate-500"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
        <span>
          Mermaid blocks and images become slides · nearest heading becomes the
          title
        </span>
        <span>No analytics or tracking · processed locally</span>
      </div>
    </div>
  );
};
