/**
 * Summarizes the presentation/export workflow and links to local distribution channels (offline
 * package, Docker, and VS Code extensions) below the main workspace. Every claim stays aligned with
 * README.md and docs/DECISIONS.md (ADR-020, ADR-080).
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
    <div className="mt-8 space-y-6">
      <section aria-label="Capabilities" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Presentation size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2>Present</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Click <strong>Start Slideshow</strong> for distraction-free slides with keyboard
            navigation, grid view, slide titles, and an auto-hiding header. Press{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              ESC
            </kbd>{' '}
            to return without losing your text.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <FileDown size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2>Export PDF &amp; PowerPoint</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Open <strong>Export PDF / PPTX</strong> in the viewer header to save a 16:9 vector PDF
            with selectable text or download an editable-title PowerPoint (<code>.pptx</code>) file
            built right in your browser.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2>Private &amp; Native</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Your Markdown stays in your browser with no account, analytics, or tracking, and follows
            your OS light or dark theme automatically while keeping exports crisp and light.
          </p>
        </div>
      </section>

      <section
        aria-label="Other ways to run Mermaid Slides"
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <HardDrive size={16} className="text-slate-600 dark:text-slate-400" aria-hidden="true" />
              <h2>Use Locally (Offline Package or Docker)</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Run without internet access on loopback-only local servers via the offline zip or
              Docker image.
            </p>
            <a
              href="https://github.com/kanad13/mermaid-slideshow/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
            >
              <Download size={14} aria-hidden="true" />
              <span>Download offline package</span>
            </a>
          </div>

          <div
            aria-hidden="true"
            className="hidden w-px self-stretch bg-slate-200 md:block dark:bg-slate-800"
          />

          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Code2 size={16} className="text-slate-600 dark:text-slate-400" aria-hidden="true" />
              <h2>VS Code Tools</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Present Mermaid-only or full Markdown decks inside VS Code.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
              {VSCODE_TOOLS.map((tool) => (
                <a
                  key={tool.href}
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {tool.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
