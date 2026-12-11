/**
 * Introduces Mermaid Slides above the fold and advertises its full workflow (browser slideshow,
 * 16:9 vector PDF, and editable PowerPoint export) while staying aligned with ADR-020 and ADR-080.
 */
import { FileDown, Presentation, ShieldCheck } from 'lucide-react';

export const EditorHeader = () => {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm"
          >
            <Presentation size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Mermaid Slides
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Markdown diagrams to slides, PDF &amp; PowerPoint
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300">
            <FileDown size={14} aria-hidden="true" />
            <span>Vector PDF &amp; PowerPoint (.pptx) export in viewer</span>
          </span>
          <a
            href="https://github.com/kanad13/mermaid-slideshow"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            GitHub
          </a>
        </div>
      </div>

      <div className="mt-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          Present Mermaid diagrams from Markdown. Export to PDF or PowerPoint.
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Load a Markdown file or paste Mermaid diagrams and images to present full-screen slides in
          your browser, then export 16:9 vector PDFs or editable-title PowerPoint decks from the
          viewer header. Nothing is uploaded.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1 dark:border-slate-800 dark:bg-slate-800/70">
            <Presentation size={14} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            Full-screen slides &amp; grid view
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1 dark:border-slate-800 dark:bg-slate-800/70">
            <FileDown size={14} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            16:9 PDF &amp; editable .pptx export
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1 dark:border-slate-800 dark:bg-slate-800/70">
            <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            No analytics or tracking · local processing
          </span>
        </div>
      </div>
    </header>
  );
};
