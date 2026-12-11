/**
 * Offers PDF and PowerPoint export of the whole deck and announces progress and failures.
 *
 * PDF uses the browser's print dialog ("Save as PDF"), which keeps diagrams as vector graphics with
 * selectable text. PowerPoint is assembled in the page and downloaded as a `.pptx` file.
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
        className="flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600 disabled:opacity-50 disabled:cursor-wait"
      >
        <Download size={16} />
        <span className="text-sm font-medium">Export</span>
      </button>

      <p
        role="status"
        aria-live="polite"
        className="absolute right-0 top-full mt-1 whitespace-nowrap text-xs text-gray-600"
      >
        {status}
      </p>

      {isOpen && (
        <div
          role="menu"
          aria-label="Export deck"
          className="absolute right-0 top-full z-20 mt-2 w-56 rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={startPdf}
            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
          >
            PDF (print dialog)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={startPptx}
            className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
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
