/**
 * Renders the full-width top bar and centered hero for the start screen, advertising slideshow
 * presentation plus PDF and PowerPoint export without duplicating the viewer's export menu
 * (ADR-020, ADR-080).
 */
import { FileDown, Presentation } from 'lucide-react';

export const EditorHeader = () => {
  return (
    <header>
      <div className="border-b border-slate-200/80 bg-white/80 backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm"
            >
              <Presentation size={17} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Mermaid Slides
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
              <FileDown size={14} aria-hidden="true" />
              <span>PDF &amp; PowerPoint (.pptx) export in viewer</span>
            </span>
            <a
              href="https://github.com/kanad13/mermaid-slideshow"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:text-slate-100"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 pt-12 pb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance] sm:text-4xl dark:text-white">
          Markdown Mermaid diagrams to slides, PDF, and PowerPoint
        </h1>
        <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-slate-600 [text-wrap:balance] dark:text-slate-400">
          Load a Markdown file or paste Mermaid diagrams and images to present full-screen in your
          browser, then export vector PDF or editable .pptx decks. Nothing is uploaded.
        </p>
      </div>
    </header>
  );
};
