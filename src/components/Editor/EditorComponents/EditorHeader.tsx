/**
 * Start-screen navigation bar and hero header.
 *
 * Keeps the sticky top bar as a direct sibling of the hero `<header>` so `position: sticky` stays
 * pinned across the full landing page scroll while `<header>` (banner) retains the hero headline
 * and PDF/PowerPoint export messaging without mounting a duplicate export menu. Guide links open
 * in a new tab so clicking documentation never discards unsaved in-memory Markdown.
 */
import { BookOpen, ExternalLink, Play, Presentation } from 'lucide-react';

interface EditorHeaderProps {
  onTryDemo?: () => void;
}

const SECTION_LINKS = [
  { href: '#why-mermaid-slides', label: 'Why' },
  { href: '#showcase', label: 'Preview' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#run-offline', label: 'Run offline' },
  { href: '#vscode-extensions', label: 'VS Code' },
  { href: '#faq', label: 'FAQ' },
];

export const EditorHeader = ({ onTryDemo }: EditorHeaderProps) => {
  return (
    <>
      <div className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <a
            href="#top"
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm"
            >
              <Presentation size={17} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Mermaid Slides
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-100"
              >
                {item.label}
              </a>
            ))}
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-slate-200 sm:inline-block dark:bg-slate-800"
            />
            <a
              href="guides/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-100"
            >
              <span>Guides</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
            <a
              href="https://github.com/kanad13/mermaid-slideshow"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>GitHub</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>

      <header id="top" className="mx-auto max-w-5xl scroll-mt-20 px-6 pt-12 pb-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1 text-xs font-medium text-blue-700 dark:border-blue-900/80 dark:bg-blue-950/60 dark:text-blue-300">
          Free · Open Source · Runs in your browser
        </p>

        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance] sm:text-4xl dark:text-white">
          Turn Markdown Mermaid diagrams into presentations, PDF, and PowerPoint
        </h1>

        <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
          Load a Markdown file or paste Mermaid diagrams and images to run full-screen
          presentations, then export 16:9 vector PDF or PowerPoint (.pptx / PPT) decks locally.
          Nothing is uploaded.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onTryDemo && (
            <button
              type="button"
              onClick={onTryDemo}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-slate-950"
            >
              <Play size={14} aria-hidden="true" />
              <span>Try Live Demo</span>
            </button>
          )}
          <a
            href="guides/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>Read Guides</span>
            <ExternalLink size={12} aria-hidden="true" className="text-slate-400 dark:text-slate-500" />
          </a>
        </div>
      </header>
    </>
  );
};
