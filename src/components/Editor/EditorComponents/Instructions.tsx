/**
 * Summarizes presentation, export, and local-privacy guarantees in an open three-column grid,
 * followed by a compact two-column distribution bar for Offline, Docker, and VS Code channels.
 * Every claim stays aligned with README.md and docs/DECISIONS.md (ADR-020, ADR-080).
 */
import { Code2, Download, FileDown, HardDrive, Presentation, ShieldCheck } from 'lucide-react';

const VSCODE_TOOLS = [
  {
    href: 'https://marketplace.visualstudio.com/items?itemName=KunalPathak.mermaid-slideshow',
    label: 'Mermaid Slideshow',
  },
  {
    href: 'https://marketplace.visualstudio.com/items?itemName=KunalPathak.markdown-presentation-tool',
    label: 'Markdown Presentation Tool',
  },
];

export const Instructions = () => {
  return (
    <div className="mt-12 space-y-8">
      <section
        aria-label="Capabilities"
        className="grid grid-cols-1 gap-8 border-t border-slate-200/90 pt-8 md:grid-cols-3 dark:border-slate-800"
      >
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Presentation size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2>Present</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
            Full-screen slides with keyboard navigation, grid view, and an auto-hiding header. Press{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              ESC
            </kbd>{' '}
            to edit anytime.
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <FileDown size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2>Export PDF &amp; PowerPoint</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
            Open <strong>Export PDF / PPTX</strong> in the viewer header for 16:9 vector PDFs or
            editable-title PowerPoint decks.
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2>Native &amp; Private</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:pretty] dark:text-slate-400">
            Follows your OS light or dark theme automatically with light exports. Markdown stays on
            your device.
          </p>
        </div>
      </section>

      <section
        aria-label="Other ways to run Mermaid Slides"
        className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/90 bg-white/80 px-5 py-4 text-sm md:grid-cols-2 md:divide-x md:divide-slate-200/90 dark:border-slate-800 dark:bg-slate-900/60 dark:md:divide-slate-800"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <HardDrive size={14} aria-hidden="true" />
            <span>Run locally</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600 dark:text-slate-400">
            <a
              href="https://github.com/kanad13/mermaid-slideshow/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              <Download size={13} aria-hidden="true" />
              <span>Download offline package</span>
            </a>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <a
              href="https://github.com/kanad13/mermaid-slideshow/pkgs/container/mermaid-slideshow"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Docker image
            </a>
          </div>
        </div>

        <div className="space-y-1.5 md:pl-6">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Code2 size={14} aria-hidden="true" />
            <span>VS Code extensions</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {VSCODE_TOOLS.map((tool, index) => (
              <span key={tool.href} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                {index > 0 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                )}
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  {tool.label}
                </a>
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
