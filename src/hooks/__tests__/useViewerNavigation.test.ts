/**
 * Verifies slide index wrap-around, boundary jumps, grid toggle, and thumbnail selection in
 * useViewerNavigation.
 */
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useViewerNavigation } from '../useViewerNavigation';

describe('useViewerNavigation', () => {
  const totalItems = 5;

  it('starts on slide 0 in single-slide view', () => {
    const { result } = renderHook(() => useViewerNavigation(totalItems));

    expect(result.current.currentIndex).toBe(0);
    expect(result.current.isGridView).toBe(false);
  });

  it('steps forward and wraps from last slide to first', () => {
    const { result } = renderHook(() => useViewerNavigation(totalItems));

    act(() => result.current.goToNext());
    expect(result.current.currentIndex).toBe(1);

    act(() => result.current.goToLast());
    expect(result.current.currentIndex).toBe(4);

    act(() => result.current.goToNext());
    expect(result.current.currentIndex).toBe(0);
  });

  it('steps backward and wraps from first slide to last', () => {
    const { result } = renderHook(() => useViewerNavigation(totalItems));

    act(() => result.current.goToPrevious());
    expect(result.current.currentIndex).toBe(4);

    act(() => result.current.goToPrevious());
    expect(result.current.currentIndex).toBe(3);

    act(() => result.current.goToFirst());
    expect(result.current.currentIndex).toBe(0);
  });

  it('toggles grid view and exits grid view when selecting a slide', () => {
    const { result } = renderHook(() => useViewerNavigation(totalItems));

    act(() => result.current.toggleGridView());
    expect(result.current.isGridView).toBe(true);

    act(() => result.current.handleDiagramSelect(2));
    expect(result.current.currentIndex).toBe(2);
    expect(result.current.isGridView).toBe(false);
  });
});
