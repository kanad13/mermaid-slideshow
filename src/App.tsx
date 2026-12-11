/**
 * Owns top-level editor/viewer mode and the active Markdown text. Keeping Markdown text above the
 * mode switch preserves loaded or pasted input when the user returns from the viewer to edit.
 */
import { useState } from 'react';
import { Editor } from './components/Editor/Editor';
import { Viewer } from './components/Viewer/Viewer';
import { Diagram } from './types/diagram';

function App() {
  const [isViewMode, setIsViewMode] = useState(false);
  const [markdownText, setMarkdownText] = useState('');
  const [diagrams, setDiagrams] = useState<Diagram[]>([]);

  const handleViewDiagrams = (extractedDiagrams: Diagram[]) => {
    setDiagrams(extractedDiagrams);
    setIsViewMode(true);
  };

  const handleBackToEditor = () => {
    setIsViewMode(false);
  };

  if (isViewMode && diagrams.length > 0) {
    return (
      <Viewer
        diagrams={diagrams}
        onBackToEditor={handleBackToEditor}
        autoHideEnabled={false}
      />
    );
  }

  return (
    <Editor
      markdownText={markdownText}
      onMarkdownChange={setMarkdownText}
      onViewDiagrams={handleViewDiagrams}
    />
  );
}

export default App;