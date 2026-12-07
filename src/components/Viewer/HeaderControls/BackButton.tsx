/**
 * Returns from the viewer to the editor with the loaded text intact.
 */
import { FileText } from 'lucide-react';
import type { BackButtonProps } from '../../../types/components';

export const BackButton = ({ onBackToEditor }: BackButtonProps) => {
  return (
    <button
      onClick={onBackToEditor}
      className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors hover:scale-105 transform bg-gray-100 hover:bg-gray-200 text-gray-700"
    >
      <FileText size={18} />
      <span className="font-medium">Back to Editor</span>
    </button>
  );
};
