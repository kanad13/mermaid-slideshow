/**
 * Offers PDF and PowerPoint export of the whole deck from the viewer header and announces progress
 * and failures. PDF uses the browser print dialog ("Save as PDF") so diagrams stay vector graphics
 * with selectable text; PowerPoint is assembled in the page and downloaded as a `.pptx` file.
 */
import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { PrintDeck } from '../../Export/PrintDeck';
import { exportPptx } from '../../../utils/pptxExport';
import type { Diagram } from '../../../types/diagram';

interface ExportMenuProps {
  diagrams: Diagram[];
  showTitles: boolean;
  onActiveChange?: (_isActive: boolean) => void;
}

const PPTX_FILE_NAME = 'mermaid-slides.pptx';

export const ExportMenu = ({
  diagrams,
  showTitles,
  onActiveChange,
}: ExportMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [status, setStatus] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onActiveChange?.(isOpen || isBusy);
  }, [isOpen, isBusy, onActiveChange]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    // Document pointerdown dismisses the menu even when an ancestor transform clips fixed layers.
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isPrinting) {
      return undefined;
    }
    const endPrint = () => setIsPrinting(false);
    window.addEventListener('afterprint', endPrint);
    return () => window.removeEventListener('afterprint', endPrint);
  }, [isPrinting]);

  const startPdf = () => {
    setIsOpen(false);
    setIsBusy(true);
    setStatus('Preparing PDF...');
    setIsPrinting(true);
  };

  const printWhenReady = () => {
    setStatus('');
    setIsBusy(false);
    window.print();
  };

  const startPptx = async () => {
    setIsOpen(false);
    setIsBusy(true);
    setStatus('Preparing PowerPoint...');
    try {
      await exportPptx(diagrams, {
        showTitles,
        fileName: PPTX_FILE_NAME,
        onProgress: (completed, total) =>
          setStatus(`Building PowerPoint: slide ${completed} of ${total}`),
      });
      setStatus(`Downloaded ${PPTX_FILE_NAME}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setStatus(`PowerPoint export failed: ${message}`);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          // Escape otherwise leaves the viewer through the global keyboard handler.
          event.stopPropagation();
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isBusy}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-50 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
      >
        <Download size={16} aria-hidden="true" />
        <span>Export PDF / PPTX</span>
      </button>

      <p
        role="status"
        aria-live="polite"
        className="absolute right-0 top-full z-30 mt-11 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400"
      >
        {status}
      </p>

      {isOpen && (
        <div
          role="menu"
          aria-label="Export deck"
          className="absolute right-0 top-full z-30 mt-11 w-60 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={startPdf}
            className="block w-full px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 focus:bg-slate-100 focus:outline-none dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:bg-slate-800"
          >
            Save as PDF (via Print)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={startPptx}
            className="block w-full px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 focus:bg-slate-100 focus:outline-none dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:bg-slate-800"
          >
            PowerPoint (.pptx)
          </button>
        </div>
      )}

      {isPrinting && (
        <PrintDeck
          diagrams={diagrams}
          showTitles={showTitles}
          onReady={printWhenReady}
        />
      )}
    </div>
  );
};
