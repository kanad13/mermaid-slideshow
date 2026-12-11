/**
 * Groups the viewer controls (back, navigation, progress, export, grid, settings) and hides them on
 * idle when auto-hide is on, so slides get the full height during a talk.
 */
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
  onShowTitlesToggle
}: ViewerHeaderProps) => {
  const { isVisible } = useAutoHide({
    timeout: autoHideEnabled ? 2000 : 0,
    initiallyVisible: true
  });
  const isHidden = autoHideEnabled && !isVisible;
  // Overlay when auto-hide is enabled so sliding the header off-screen gives slides full viewport height.
  const positionClasses = autoHideEnabled ? 'absolute inset-x-0 top-0 z-30' : '';
  const visibilityClasses = isHidden
    ? '-translate-y-full pointer-events-none'
    : 'translate-y-0';

  return (
    <header
      className={`border-b shadow-sm transition-transform duration-300 bg-white border-gray-200 ${positionClasses} ${visibilityClasses}`}
    >
      {/* Main Header */}
      <div className="px-6 py-4 flex items-center justify-between">
        <BackButton onBackToEditor={onBackToEditor} />

        {/* Center: Navigation controls with counter */}
        <HeaderNavigation 
          currentIndex={currentIndex}
          totalDiagrams={totalDiagrams}
          onPrevious={onPrevious}
          onNext={onNext}
          onFirst={onFirst}
          onLast={onLast}
        />

        {/* Right: Controls */}
        <div className="flex items-center space-x-3">
          <SettingsPanel 
            autoHideEnabled={autoHideEnabled}
            onAutoHideToggle={onAutoHideToggle}
            showTitles={showTitles}
            onShowTitlesToggle={onShowTitlesToggle}
          />
          
          <ExportMenu diagrams={diagrams} showTitles={showTitles} />

          <GridViewToggle 
            isGridView={isGridView}
            onToggleGridView={onToggleGridView}
          />
        </div>
      </div>

      {/* Progress Bar */}
      <ProgressBar 
        currentIndex={currentIndex}
        totalDiagrams={totalDiagrams}
      />
    </header>
  );
};
