/**
 * Owns the start screen: Markdown input from a file, the sample, or the text area, and the slides
 * derived from it. Markdown text is controlled by App so returning from the viewer preserves it,
 * and slides are derived during render with useMemo so text and slides never disagree.
 */
import React, { useMemo, useState } from 'react';
import { FileUpload } from '../FileUpload/FileUpload';
import { sampleMarkdown } from '../../utils/sampleData';
import { parseMermaidDiagrams } from '../../utils/mermaidParser';
import { EditorHeader } from './EditorComponents/EditorHeader';
import { MarkdownTextarea } from './EditorComponents/MarkdownTextarea';
import { StatusMessages } from './EditorComponents/StatusMessages';
import { Instructions } from './EditorComponents/Instructions';
import { LegalDialogs } from './EditorComponents/LegalDialogs';
import { Diagram } from '../../types/diagram';

interface EditorProps {
  markdownText: string;
  onMarkdownChange: (_text: string) => void;
  onViewDiagrams: (_diagrams: Diagram[]) => void;
}

const NO_SLIDES_MESSAGE =
  'No mermaid diagrams or images found in the markdown text.';

export const Editor: React.FC<EditorProps> = ({
  markdownText,
  onMarkdownChange,
  onViewDiagrams,
}) => {
  const [fileError, setFileError] = useState<string>('');
  const hasMarkdown = markdownText.trim().length > 0;
  // Parsing is pure and fast, so it is derived during render rather than synchronized by an effect.
  const diagrams = useMemo(
    () => (hasMarkdown ? parseMermaidDiagrams(markdownText) : []),
    [hasMarkdown, markdownText]
  );
  const error =
    fileError || (hasMarkdown && diagrams.length === 0 ? NO_SLIDES_MESSAGE : '');

  const replaceText = (text: string): void => {
    onMarkdownChange(text);
    setFileError('');
  };

  const handleViewDiagrams = (): void => {
    if (diagrams.length > 0) {
      onViewDiagrams(diagrams);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-lg shadow-lg p-6 bg-white">
          <EditorHeader />

          <div className="space-y-4">
            <FileUpload
              onFileLoad={replaceText}
              onFileError={setFileError}
              onLoadSample={() => replaceText(sampleMarkdown)}
              onViewDiagrams={handleViewDiagrams}
              onClear={() => replaceText('')}
              hasMarkdown={hasMarkdown}
              hasSlides={diagrams.length > 0}
            />

            <MarkdownTextarea 
              markdownText={markdownText}
              onTextChange={replaceText}
            />

          </div>

          <StatusMessages 
            error={error}
          />

          <Instructions />
        </div>

        <LegalDialogs />
      </div>
    </div>
  );
};