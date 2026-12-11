/**
 * Owns the start screen: full-bleed editorial layout with the unified Markdown workspace above the
 * fold, followed by concise capability highlights, local distribution links, and legal dialogs.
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
    <div className="min-h-screen bg-slate-50/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <EditorHeader />

      <div className="mx-auto max-w-4xl px-6 pb-12">
        <main>
          <FileUpload
            onFileLoad={replaceText}
            onFileError={setFileError}
            onLoadSample={() => replaceText(sampleMarkdown)}
            onViewDiagrams={handleViewDiagrams}
            onClear={() => replaceText('')}
            hasMarkdown={hasMarkdown}
            hasSlides={diagrams.length > 0}
            slideCount={diagrams.length}
          >
            <MarkdownTextarea
              markdownText={markdownText}
              onTextChange={replaceText}
            />
          </FileUpload>

          <StatusMessages error={error} />
        </main>

        <Instructions />
        <LegalDialogs />
      </div>
    </div>
  );
};
