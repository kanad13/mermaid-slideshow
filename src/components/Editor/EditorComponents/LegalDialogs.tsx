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
const LAST_UPDATED = 'December 11, 2026';

export const LegalDialogs = () => {
  const [activeNotice, setActiveNotice] = useState<NoticeKind | null>(null);
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const openNotice = (
    kind: NoticeKind,
    trigger: HTMLButtonElement
  ) => {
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

  const title =
    activeNotice === 'privacy' ? 'Privacy Notice' : 'Legal Notice';

  return (
    <>
      <footer className="mt-8 pt-4 border-t text-center text-sm border-gray-200 text-gray-500">
        <div className="flex justify-center space-x-6">
          <button
            type="button"
            onClick={(event) => openNotice('privacy', event.currentTarget)}
            className="hover:underline hover:text-gray-700"
          >
            Privacy Notice
          </button>
          <button
            type="button"
            onClick={(event) => openNotice('legal', event.currentTarget)}
            className="hover:underline hover:text-gray-700"
          >
            Legal Notice
          </button>
        </div>
      </footer>

      {activeNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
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
            className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto text-gray-900"
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 id={titleId} className="text-lg font-semibold">
                {title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close dialog"
                onClick={closeNotice}
                className="p-1 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 text-sm leading-relaxed space-y-4 text-gray-700">
              {activeNotice === 'privacy' ? (
                <>
                  <p className="text-xs text-gray-500">
                    Last updated: {LAST_UPDATED}
                  </p>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">
                      What stays on your device
                    </h3>
                    <p>
                      Markdown parsing, Mermaid rendering, and PDF and PowerPoint
                      exports run inside your browser. Mermaid Slides has no
                      application backend, accounts, analytics, telemetry,
                      cookies, or browser storage.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">
                      Web hosting (mermaid-slides.com)
                    </h3>
                    <p>
                      When you open the hosted web app, Cloudflare (CDN proxy)
                      and GitHub Pages (static origin) receive your IP address
                      and standard request metadata to deliver the site securely
                      under Art. 6(1)(f) GDPR (legitimate interest). Both
                      providers operate in the United States under the EU-U.S.
                      Data Privacy Framework and standard contractual clauses.
                      Running the offline package or Docker image avoids these
                      hosting requests.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">
                      Remote images in your Markdown
                    </h3>
                    <p>
                      If your Markdown references a remote image URL, your
                      browser requests that image directly from the external
                      host when showing the slide and again when building a
                      PowerPoint export.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">
                      Your rights and contact
                    </h3>
                    <p>
                      Under the GDPR, you may request access, correction, or
                      deletion of personal data, object to processing, or lodge
                      a complaint with a supervisory authority. Controller:
                      Kunal Pathak. For privacy questions, open an issue on{' '}
                      <a
                        href={ISSUES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
                      >
                        GitHub Issues
                      </a>
                      .
                    </p>
                  </section>
                </>
              ) : (
                <>
                  <p className="text-xs text-gray-500">
                    Last updated: {LAST_UPDATED}
                  </p>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">Maintainer</h3>
                    <p>Kunal Pathak</p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">Purpose</h3>
                    <p>
                      Mermaid Slides is a free, non-commercial, open-source tool
                      released under the MIT License for turning Markdown
                      Mermaid diagrams and images into slides.
                    </p>
                  </section>

                  <section className="space-y-1">
                    <h3 className="font-semibold text-gray-900">
                      Contact and source code
                    </h3>
                    <p>
                      For questions, bug reports, or legal inquiries, contact
                      the maintainer via{' '}
                      <a
                        href={ISSUES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
                      >
                        GitHub Issues
                      </a>
                      . Source code is published at{' '}
                      <a
                        href={REPOSITORY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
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
