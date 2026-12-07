/**
 * Builds the print tree for PDF export: every slide on its own 16:9 landscape page, rendered off
 * screen and shown only by the print stylesheet in `index.css`.
 *
 * The deck renders while laid out (not `display: none`) because Mermaid measures text with real
 * layout. It reports ready once every slide has rendered or failed, or after a bounded wait, so one
 * slow image cannot block the whole export.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SlideContent } from '../Slide/SlideContent';
import type { Diagram } from '../../types/diagram';

const PRINT_WAIT_LIMIT_MS = 15000;

interface PrintDeckProps {
  diagrams: Diagram[];
  showTitles: boolean;
  onReady: () => void;
}

export const PrintDeck = ({
  diagrams,
  showTitles,
  onReady,
}: PrintDeckProps) => {
  const pending = useRef(new Set(diagrams.map((diagram) => diagram.id)));
  const readyCallback = useRef(onReady);
  readyCallback.current = onReady;
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), PRINT_WAIT_LIMIT_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isReady) {
      readyCallback.current();
    }
  }, [isReady]);

  const settle = (id: string) => {
    pending.current.delete(id);
    if (pending.current.size === 0) {
      setIsReady(true);
    }
  };

  return createPortal(
    <div className="print-deck" data-print-ready={isReady} aria-hidden="true">
      {diagrams.map((diagram, index) => (
        <section className="print-slide" key={diagram.id}>
          {showTitles && diagram.title && (
            <h1 className="print-title">{diagram.title}</h1>
          )}
          <div className="print-body">
            <SlideContent
              diagram={diagram}
              variant="print"
              onSettled={() => settle(diagram.id)}
            />
          </div>
          {/* The deck numbers its own pages: browsers draw page numbers only together with the title,
              date, and URL, and only when the print dialog adds page margins. */}
          <p className="print-page-number">
            {index + 1} / {diagrams.length}
          </p>
        </section>
      ))}
    </div>,
    document.body
  );
};
