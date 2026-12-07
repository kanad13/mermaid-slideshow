/**
 * Shows the current slide at full size. The slide is keyed by its ID, so moving to another slide
 * mounts a fresh SlideContent and never shows the previous diagram while the next one renders.
 */
import { SlideContent } from '../Slide/SlideContent';
import type { DiagramViewerProps } from '../../types/components';

export const DiagramViewer = ({ diagram, showTitles = true }: DiagramViewerProps) => (
  <div className="flex min-h-0 flex-1 flex-col">
    {showTitles && diagram.title && (
      <div className="flex-shrink-0 px-6 pt-8 pb-4 text-center">
        <h1 className="inline-block border-b-2 border-blue-300 pb-3 text-3xl font-bold text-blue-600 break-words">
          {diagram.title}
        </h1>
      </div>
    )}

    <div className="min-h-0 flex-1 p-4">
      <SlideContent key={diagram.id} diagram={diagram} variant="screen" />
    </div>
  </div>
);
