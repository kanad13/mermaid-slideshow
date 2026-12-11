/**
 * Groups the viewer controls (back, navigation, progress, export, grid, settings) and hides them on
 * idle when auto-hide is on, so slides get the full height during a talk.
 */
import { useState } from 'react';
import { BackButton } from './HeaderControls/BackButton';
import { HeaderNavigation } from './HeaderControls/HeaderNavigation';
import { SettingsPanel } from '../Settings/SettingsPanel';
import { GridViewToggle } from './HeaderControls/GridViewToggle';
import { ProgressBar } from './HeaderControls/ProgressBar';
import { ExportMenu } from './HeaderControls/ExportMenu';
import { useAutoHide } from '../../hooks/useAutoHide';
import type { ViewerHeaderProps } from '../../types/components';

export const ViewerHeader = ({
  diagrams,
  currentIndex,
  totalDiagrams,
  isGridView,
  onBackToEditor,
  onToggleGridView,
  onPrevious,
  onNext,
  onFirst,
  onLast,
  autoHideEnabled = false,
  onAutoHideToggle,
  showTitles = true,
  onShowTitlesToggle,
}: ViewerHeaderProps) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExportActive, setIsExportActive] = useState(false);
  const hasOpenMenu = isSettingsOpen || isExportActive;

  // Pause idle hiding while a header popover or export is active so open controls stay reachable.
  const { isVisible } = useAutoHide({
    timeout: autoHideEnabled && !hasOpenMenu ? 2000 : 0,
    initiallyVisible: true,
  });

  const isHidden = autoHideEnabled && !hasOpenMenu && !isVisible;
  // Overlay and transform only when auto-hide is enabled so default mode avoids unnecessary layers.
  const autoHideClasses = autoHideEnabled
    ? `absolute inset-x-0 top-0 z-30 transition-transform duration-300 ${
        isHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`
    : '';

  return (
    <header
      className={`border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 ${autoHideClasses}`}
    >
      <div className="flex items-center justify-between gap-4 px-6 py-3.5">
        <BackButton onBackToEditor={onBackToEditor} />

        <HeaderNavigation
          currentIndex={currentIndex}
          totalDiagrams={totalDiagrams}
          onPrevious={onPrevious}
          onNext={onNext}
          onFirst={onFirst}
          onLast={onLast}
        />

        <div className="flex items-center gap-2.5">
          <ExportMenu
            diagrams={diagrams}
            showTitles={showTitles}
            onActiveChange={setIsExportActive}
          />

          <GridViewToggle
            isGridView={isGridView}
            onToggleGridView={onToggleGridView}
          />

          <SettingsPanel
            autoHideEnabled={autoHideEnabled}
            onAutoHideToggle={onAutoHideToggle}
            showTitles={showTitles}
            onShowTitlesToggle={onShowTitlesToggle}
            onOpenChange={setIsSettingsOpen}
          />
        </div>
      </div>

      <ProgressBar
        currentIndex={currentIndex}
        totalDiagrams={totalDiagrams}
      />
    </header>
  );
};
