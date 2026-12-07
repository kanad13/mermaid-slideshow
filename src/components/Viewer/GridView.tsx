/**
 * Shows every slide as a thumbnail card. Cards are buttons, so a keyboard user can open any slide,
 * and aria-current marks the slide the viewer returns to.
 */
import { SlideContent } from '../Slide/SlideContent';
import { getDiagramType } from '../../utils/mermaidParser';
import type { GridViewProps } from '../../types/components';

export const GridView = ({ 
  diagrams, 
  currentIndex, 
  onDiagramSelect,
  showTitles = true
}: GridViewProps) => {
  return (
    <div className="min-h-0 flex-1 overflow-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {diagrams.map((diagram, index) => (
          <button
            type="button"
            key={diagram.id}
            aria-current={currentIndex === index ? 'true' : undefined}
            className={`block w-full text-left border rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              currentIndex === index
                ? 'border-blue-500 shadow-lg'
                : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
            onClick={() => onDiagramSelect(index)}
          >
            <div className="mb-3">
              <span className="text-sm font-medium text-gray-700">
                {showTitles && diagram.title 
                  ? diagram.title 
                  : `${diagram.type === 'image' ? 'Image' : 'Diagram'} ${index + 1}`
                }
              </span>
              <span className="ml-2 text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                {diagram.type === 'image' ? 'image' : getDiagramType(diagram.code)}
              </span>
            </div>
            <div className="h-48 overflow-hidden rounded border bg-gray-50 p-2">
              <SlideContent diagram={diagram} variant="thumbnail" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
