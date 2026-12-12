/**
 * Shows the current slide at full size. The slide is keyed by its ID, so moving to another slide
 * mounts a fresh SlideContent and never shows the previous diagram while the next one renders.
 */
import { SlideContent } from '../Slide/SlideContent';
import type { Diagram } from '../../types/diagram';

interface DiagramViewerProps {
  diagram: Diagram;
  showTitles?: boolean;
}

export const DiagramViewer = ({
  diagram,
  showTitles = true,
}: DiagramViewerProps) => (
  <div className="flex min-h-0 flex-1 flex-col">
    {showTitles && diagram.title && (
      <div className="flex-shrink-0 px-6 pt-7 pb-3 text-center">
        <h1 className="inline-block border-b-2 border-blue-500/40 pb-2.5 text-3xl font-bold tracking-tight text-slate-900 break-words dark:border-blue-400/40 dark:text-slate-100">
          {diagram.title}
        </h1>
      </div>
    )}

    <div className="flex min-h-0 flex-1 overflow-hidden p-4">
      <SlideContent key={diagram.id} diagram={diagram} variant="screen" />
    </div>
  </div>
);
