/**
 * Start-screen editor and landing layout.
 *
 * Coordinates Markdown input state, pure slide parsing during render, inline file/parse error
 * alerts, one-click demo launch into the viewer, and the landing sections below the workspace.
 * Parsing runs via useMemo so typing or loading a file derives slides without an extra effect pass.
 */
import React, { useMemo, useState } from 'react';
import { FileUpload } from '../FileUpload/FileUpload';
import { sampleMarkdown } from '../../utils/sampleData';
import { parseMermaidDiagrams } from '../../utils/mermaidParser';
import { EditorHeader } from './EditorComponents/EditorHeader';
import { MarkdownTextarea } from './EditorComponents/MarkdownTextarea';
import { Instructions } from './EditorComponents/Instructions';
import { LegalDialogs } from './EditorComponents/LegalDialogs';
import type { Diagram } from '../../types/diagram';

interface EditorProps {
  markdownText: string;
  onMarkdownChange: (text: string) => void;
  onViewDiagrams: (diagrams: Diagram[]) => void;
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
  // Derive slides during render because parsing is pure and synchronous; avoids effect-induced double passes.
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

  const handleTryDemo = (): void => {
    // Update parent state before entering the viewer so returning via Back or Escape keeps the sample editable.
    replaceText(sampleMarkdown);
    const sampleSlides = parseMermaidDiagrams(sampleMarkdown);
    if (sampleSlides.length > 0) {
      onViewDiagrams(sampleSlides);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <EditorHeader onTryDemo={handleTryDemo} />

      <div className="mx-auto max-w-5xl px-6 pb-16">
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

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300"
            >
              <p>{error}</p>
            </div>
          )}

          <Instructions />
        </main>

        <LegalDialogs />
      </div>
    </div>
  );
};
