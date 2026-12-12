/**
 * Shows every slide as a thumbnail card. Cards are buttons so a keyboard user can open any slide,
 * and `aria-current` marks the slide the viewer returns to.
 */
import { SlideContent } from '../Slide/SlideContent';
import type { Diagram } from '../../types/diagram';

interface GridViewProps {
  diagrams: Diagram[];
  currentIndex: number;
  onDiagramSelect: (index: number) => void;
  showTitles?: boolean;
}

export const GridView = ({
  diagrams,
  currentIndex,
  onDiagramSelect,
  showTitles = true,
}: GridViewProps) => {
  return (
    <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-6 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {diagrams.map((diagram, index) => (
          <button
            type="button"
            key={diagram.id}
            aria-current={currentIndex === index ? 'true' : undefined}
            className={`block w-full cursor-pointer rounded-xl border bg-white p-4 text-left transition-all hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-900 ${
              currentIndex === index
                ? 'border-blue-500 ring-2 ring-blue-500/30 shadow-md dark:border-blue-400 dark:ring-blue-400/30'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
            }`}
            onClick={() => onDiagramSelect(index)}
          >
            <div className="mb-3 flex min-h-[2.5rem] items-start justify-between gap-2">
              <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 dark:text-slate-100">
                {showTitles && diagram.title
                  ? diagram.title
                  : `${diagram.type === 'image' ? 'Image' : 'Diagram'} ${index + 1}`}
              </span>
              <span className="flex-shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {diagram.type ?? 'diagram'}
              </span>
            </div>
            <div className="h-48 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
              <SlideContent diagram={diagram} variant="thumbnail" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
