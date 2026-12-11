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
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-8 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <EditorHeader />

          <main className="space-y-5">
            <FileUpload
              onFileLoad={replaceText}
              onFileError={setFileError}
              onLoadSample={() => replaceText(sampleMarkdown)}
              onViewDiagrams={handleViewDiagrams}
              onClear={() => replaceText('')}
              hasMarkdown={hasMarkdown}
              hasSlides={diagrams.length > 0}
              slideCount={diagrams.length}
            />

            <MarkdownTextarea
              markdownText={markdownText}
              onTextChange={replaceText}
            />

            <StatusMessages error={error} />
          </main>

          <Instructions />
        </div>

        <LegalDialogs />
      </div>
    </div>
  );
};
