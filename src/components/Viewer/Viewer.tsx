/**
 * Presentation mode: owns the current slide, grid mode, and viewer settings, and wires keyboard and
 * header navigation to them. The Escape key leaves the viewer unless an open menu consumes it first.
 */
import React, { useState } from 'react';
import { ViewerHeader } from './ViewerHeader';
import { DiagramViewer } from './DiagramViewer';
import { GridView } from './GridView';
import { KeyboardShortcutsHelp } from './ViewerComponents/KeyboardShortcutsHelp';
import { useKeyboardNavigation } from '../../hooks/useKeyboardNavigation';
import { useViewerNavigation } from '../../hooks/useViewerNavigation';
import { ViewerProps } from '../../types/components';

export const Viewer: React.FC<ViewerProps> = ({
  diagrams,
  onBackToEditor,
  autoHideEnabled = false,
}) => {
  const [autoHideState, setAutoHideState] = useState(autoHideEnabled);
  const [showTitles, setShowTitles] = useState(true);
  const {
    currentIndex,
    isGridView,
    goToPrevious,
    goToNext,
    goToFirst,
    goToLast,
    toggleGridView,
    handleDiagramSelect,
  } = useViewerNavigation(diagrams.length);

  useKeyboardNavigation({
    isActive: true,
    onPrevious: goToPrevious,
    onNext: goToNext,
    onFirst: goToFirst,
    onLast: goToLast,
    onEscape: onBackToEditor,
  });

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <ViewerHeader
        diagrams={diagrams}
        currentIndex={currentIndex}
        totalDiagrams={diagrams.length}
        isGridView={isGridView}
        onBackToEditor={onBackToEditor}
        onToggleGridView={toggleGridView}
        onPrevious={goToPrevious}
        onNext={goToNext}
        onFirst={goToFirst}
        onLast={goToLast}
        autoHideEnabled={autoHideState}
        onAutoHideToggle={setAutoHideState}
        showTitles={showTitles}
        onShowTitlesToggle={setShowTitles}
      />

      <main className="flex min-h-0 flex-1 flex-col bg-white dark:bg-slate-950">
        {isGridView ? (
          <GridView
            diagrams={diagrams}
            currentIndex={currentIndex}
            onDiagramSelect={handleDiagramSelect}
            showTitles={showTitles}
          />
        ) : (
          <DiagramViewer
            diagram={diagrams[currentIndex]}
            showTitles={showTitles}
          />
        )}
      </main>

      {!isGridView && <KeyboardShortcutsHelp currentIndex={currentIndex} />}
    </div>
  );
};
