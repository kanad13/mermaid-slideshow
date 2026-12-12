/**
 * Manages single-slide index navigation (with wrap-around at deck boundaries) and grid-overview mode
 * for the slideshow viewer.
 */
import { useState, useCallback } from 'react';

interface UseViewerNavigationReturn {
  currentIndex: number;
  isGridView: boolean;
  goToPrevious: () => void;
  goToNext: () => void;
  goToFirst: () => void;
  goToLast: () => void;
  toggleGridView: () => void;
  handleDiagramSelect: (index: number) => void;
}

export const useViewerNavigation = (
  totalItems: number = 0
): UseViewerNavigationReturn => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isGridView, setIsGridView] = useState(false);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
  }, [totalItems]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
  }, [totalItems]);

  const goToFirst = useCallback(() => {
    setCurrentIndex(0);
  }, []);

  const goToLast = useCallback(() => {
    setCurrentIndex(totalItems - 1);
  }, [totalItems]);

  const toggleGridView = useCallback(() => {
    setIsGridView((prev) => !prev);
  }, []);

  const handleDiagramSelect = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsGridView(false);
  }, []);

  return {
    currentIndex,
    isGridView,
    goToPrevious,
    goToNext,
    goToFirst,
    goToLast,
    toggleGridView,
    handleDiagramSelect,
  };
};
