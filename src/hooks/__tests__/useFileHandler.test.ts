/**
 * Verifies file selection, drag-and-drop handling, input reset for re-selecting the same file,
 * and error propagation in useFileHandler.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFileHandler } from '../useFileHandler';
import { isValidFile, readFileAsText } from '../../utils/fileHandler';

vi.mock('../../utils/fileHandler', () => ({
  isValidFile: vi.fn().mockReturnValue(true),
  readFileAsText: vi.fn().mockResolvedValue('mock file content'),
}));

describe('useFileHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isValidFile).mockReturnValue(true);
    vi.mocked(readFileAsText).mockResolvedValue('mock file content');
  });

  it('starts in a non-dragging state', () => {
    const { result } = renderHook(() => useFileHandler());
    expect(result.current.isDragging).toBe(false);
  });

  it('reads selected files and clears input value so re-selection triggers change', async () => {
    const { result } = renderHook(() => useFileHandler());
    const onFileLoad = vi.fn();
    const onError = vi.fn();

    const mockFile = new File(['test content'], 'test.md', {
      type: 'text/markdown',
    });
    const mockEvent = {
      target: { files: [mockFile], value: 'C:\\fakepath\\test.md' },
    };

    await act(async () => {
      await result.current.handleFileSelect(mockEvent, onFileLoad, onError);
    });

    expect(mockEvent.target.value).toBe('');
    expect(onFileLoad).toHaveBeenCalledWith('mock file content', 'test.md');
    expect(onError).not.toHaveBeenCalled();
  });

  it('toggles dragging state on dragOver and dragLeave', () => {
    const { result } = renderHook(() => useFileHandler());
    const mockEvent = { preventDefault: vi.fn() };

    act(() => {
      result.current.handleDragEvents.onDragOver(mockEvent);
    });
    expect(result.current.isDragging).toBe(true);
    expect(mockEvent.preventDefault).toHaveBeenCalled();

    act(() => {
      result.current.handleDragEvents.onDragLeave(mockEvent);
    });
    expect(result.current.isDragging).toBe(false);
  });

  it('reads dropped files and clears dragging state', async () => {
    const { result } = renderHook(() => useFileHandler());
    const onFileLoad = vi.fn();
    const onError = vi.fn();

    const mockFile = new File(['test content'], 'dropped.md', {
      type: 'text/markdown',
    });
    const mockEvent = {
      preventDefault: vi.fn(),
      dataTransfer: { files: [mockFile] },
    };

    await act(async () => {
      await result.current.handleDragEvents.onDrop(
        mockEvent,
        onFileLoad,
        onError
      );
    });

    expect(result.current.isDragging).toBe(false);
    expect(onFileLoad).toHaveBeenCalledWith('mock file content', 'dropped.md');
    expect(onError).not.toHaveBeenCalled();
  });

  it('reports validation errors for unsupported dropped files', async () => {
    vi.mocked(isValidFile).mockReturnValue(false);
    const { result } = renderHook(() => useFileHandler());
    const onFileLoad = vi.fn();
    const onError = vi.fn();

    const mockEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        files: [new File(['{}'], 'data.json', { type: 'application/json' })],
      },
    };

    await act(async () => {
      await result.current.handleDragEvents.onDrop(
        mockEvent,
        onFileLoad,
        onError
      );
    });

    expect(onFileLoad).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(
      'Please select a markdown (.md or .markdown) file.'
    );
  });
});
