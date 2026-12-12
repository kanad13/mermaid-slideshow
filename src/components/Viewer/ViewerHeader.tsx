/**
 * Groups the viewer controls (back button, slide navigation, progress bar, export menu, grid
 * toggle, and settings) and hides them on idle when auto-hide is enabled so slides fill the
 * viewport height during a presentation.
 */
import { useState } from 'react';
import { ArrowLeft, Grid, Presentation } from 'lucide-react';
import { HeaderNavigation } from './HeaderControls/HeaderNavigation';
import { ExportMenu } from './HeaderControls/ExportMenu';
import { SettingsPanel } from '../Settings/SettingsPanel';
import { useAutoHide } from '../../hooks/useAutoHide';
import type { Diagram } from '../../types/diagram';

interface ViewerHeaderProps {
  diagrams: Diagram[];
  currentIndex: number;
  totalDiagrams: number;
  isGridView: boolean;
  onBackToEditor: () => void;
  onToggleGridView: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
  autoHideEnabled?: boolean;
  onAutoHideToggle: (enabled: boolean) => void;
  showTitles?: boolean;
  onShowTitlesToggle: (enabled: boolean) => void;
}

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
  });

  const isHidden = autoHideEnabled && !hasOpenMenu && !isVisible;
  // Overlay and transform only when auto-hide is enabled so default mode avoids unnecessary layers.
  const autoHideClasses = autoHideEnabled
    ? `absolute inset-x-0 top-0 z-30 transition-transform duration-300 ${
        isHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`
    : '';
  const progressPercentage = ((currentIndex + 1) / totalDiagrams) * 100;

  return (
    <header
      className={`border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 ${autoHideClasses}`}
    >
      <div className="flex items-center justify-between gap-4 px-6 py-3.5">
        <button
          type="button"
          onClick={onBackToEditor}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Editor</span>
        </button>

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

          <button
            type="button"
            onClick={onToggleGridView}
            className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isGridView
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
            title={isGridView ? 'Switch to single view' : 'Switch to grid view'}
          >
            {isGridView ? (
              <Presentation size={16} aria-hidden="true" />
            ) : (
              <Grid size={16} aria-hidden="true" />
            )}
            <span>{isGridView ? 'Single' : 'Grid'}</span>
          </button>

          <SettingsPanel
            autoHideEnabled={autoHideEnabled}
            onAutoHideToggle={onAutoHideToggle}
            showTitles={showTitles}
            onShowTitlesToggle={onShowTitlesToggle}
            onOpenChange={setIsSettingsOpen}
          />
        </div>
      </div>

      <div className="px-6 pb-2.5">
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300 ease-out dark:from-blue-500 dark:to-indigo-400"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <span className="min-w-[40px] text-right text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            {Math.round(progressPercentage)}%
          </span>
        </div>
      </div>
    </header>
  );
};
