/**
 * Renders the footer links and accessible React dialogs for the Privacy Notice and Legal Notice.
 * Content follows docs/DECISIONS.md (ADR-080): honest, concise disclosures with GitHub Issues as
 * the sole contact channel and no private home address or personal email.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

type NoticeKind = 'privacy' | 'legal';

const REPOSITORY_URL = 'https://github.com/kanad13/mermaid-slideshow';
const ISSUES_URL = `${REPOSITORY_URL}/issues`;
const AUTHOR_URL = 'https://www.kunal-pathak.com/';

export const LegalDialogs = () => {
  const [activeNotice, setActiveNotice] = useState<NoticeKind | null>(null);
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const openNotice = (kind: NoticeKind, trigger: HTMLButtonElement) => {
    openerRef.current = trigger;
    setActiveNotice(kind);
  };

  const closeNotice = useCallback(() => {
    setActiveNotice(null);
    openerRef.current?.focus();
    openerRef.current = null;
  }, []);

  useEffect(() => {
    if (!activeNotice) {
      return undefined;
    }
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeNotice();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeNotice, closeNotice]);

  const title = activeNotice === 'privacy' ? 'Privacy Notice' : 'Legal Notice';

  return (
    <>
      <footer id="legal" className="mt-16 scroll-mt-20 border-t border-slate-200 pt-8 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mermaid Slides by{' '}
            <a
              href={AUTHOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:text-slate-100"
            >
              Kunal Pathak
            </a>{' '}
            · Free &amp; open-source under the MIT License
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <button
              type="button"
              onClick={(event) => openNotice('privacy', event.currentTarget)}
              className="transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
            >
              Privacy Notice
            </button>
            <button
              type="button"
              onClick={(event) => openNotice('legal', event.currentTarget)}
              className="transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
            >
              Legal Notice
            </button>
            <a
              href="guides/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
            >
              Guides
            </a>
            <a
              href={REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
            >
              GitHub Repository
            </a>
            <a
              href={`${REPOSITORY_URL}/releases/latest`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
            >
              Releases
            </a>
          </div>
        </div>
      </footer>

      {activeNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeNotice();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
              <h2 id={titleId} className="text-lg font-semibold">
                {title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close dialog"
                onClick={closeNotice}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {activeNotice === 'privacy' ? (
                <>
                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      We hold no user data
                    </h3>
                    <p>
                      Markdown parsing, Mermaid rendering, and PDF and PowerPoint exports run
                      locally inside your browser. This app has no backend, accounts, analytics,
                      tracking, cookies, or browser storage. We do not collect or store any personal
                      data.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Web hosting (mermaid-slides.com)
                    </h3>
                    <p>
                      When you open the hosted web app, Cloudflare, Inc. (hosting and CDN) receives
                      your IP address and standard request metadata to deliver the page. Running the
                      offline package or Docker image avoids these hosting requests.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Remote images in your Markdown
                    </h3>
                    <p>
                      If your Markdown links to a remote image URL, your browser requests that
                      image directly from the external host when showing the slide and again when
                      building a PowerPoint export. Because the entire app runs inside your
                      browser, those requests go directly from your browser and we never see them.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Questions
                    </h3>
                    <p>
                      For any questions, raise an issue on{' '}
                      <a
                        href={ISSUES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        GitHub Issues
                      </a>
                      .
                    </p>
                  </section>
                </>
              ) : (
                <>
                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Maintainer</h3>
                    <p>
                      <a
                        href={AUTHOR_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        Kunal Pathak
                      </a>{' '}
                      (kunal-pathak.com)
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">Purpose</h3>
                    <p>
                      Mermaid Slides is a free, non-commercial, open-source tool released under the
                      MIT License for turning Mermaid diagrams and images from Markdown into
                      presentations, PDFs, and PowerPoint decks.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Open-source licenses
                    </h3>
                    <p>
                      Mermaid Slides bundles third-party open-source libraries, including Mermaid,
                      React, PptxGenJS, and Lucide. View the full list of bundled packages,
                      licenses, copyright notices, and upstream source links in{' '}
                      <a
                        href="THIRD-PARTY-LICENSES.txt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        THIRD-PARTY-LICENSES.txt
                      </a>
                      .
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Contact and source code
                    </h3>
                    <p>
                      For questions, bug reports, or legal inquiries, raise an issue on{' '}
                      <a
                        href={ISSUES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        GitHub Issues
                      </a>
                      . Source code is published at{' '}
                      <a
                        href={REPOSITORY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        {REPOSITORY_URL}
                      </a>
                      .
                    </p>
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
