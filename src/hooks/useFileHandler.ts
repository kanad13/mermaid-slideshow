/**
 * Reads a dropped or selected file as text after validating its extension or MIME type.
 * Failures propagate to the caller's error callback so the editor displays them inline.
 */
import { useState } from 'react';
import { isValidFile, readFileAsText } from '../utils/fileHandler';

interface FileSelectionEvent {
  target: {
    files?: ArrayLike<File> | null;
    value?: string;
  };
}

interface PreventableEvent {
  preventDefault: () => void;
}

interface FileDropEvent extends PreventableEvent {
  dataTransfer: {
    files: ArrayLike<File>;
  };
}

type FileLoadHandler = (content: string, name: string) => void;
type FileErrorHandler = (message: string) => void;

interface DragEvents {
  onDragOver: (event: PreventableEvent) => void;
  onDragLeave: (event: PreventableEvent) => void;
  onDrop: (
    event: FileDropEvent,
    onFileLoad: FileLoadHandler,
    onError: FileErrorHandler
  ) => Promise<void>;
}

interface UseFileHandlerReturn {
  isDragging: boolean;
  handleFileSelect: (
    event: FileSelectionEvent,
    onFileLoad: FileLoadHandler,
    onError: FileErrorHandler
  ) => Promise<void>;
  handleDragEvents: DragEvents;
}

const readValidatedFile = async (
  file: File
): Promise<{ content: string; name: string }> => {
  if (!isValidFile(file)) {
    throw new Error('Please select a markdown (.md or .markdown) file.');
  }
  const content = await readFileAsText(file);
  return { content, name: file.name };
};

export const useFileHandler = (): UseFileHandlerReturn => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = async (
    event: FileSelectionEvent,
    onFileLoad: FileLoadHandler,
    onError: FileErrorHandler
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const { content, name } = await readValidatedFile(file);
      onFileLoad(content, name);
    } catch (error) {
      onError(
        error instanceof Error ? error.message : 'The file could not be read.'
      );
    } finally {
      // Clear the input so choosing the same file again after Clear Input still triggers change.
      event.target.value = '';
    }
  };

  const handleDragEvents: DragEvents = {
    onDragOver: (event) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: (event) => {
      event.preventDefault();
      setIsDragging(false);
    },
    onDrop: async (event, onFileLoad, onError) => {
      event.preventDefault();
      setIsDragging(false);

      const file = Array.from(event.dataTransfer.files)[0];
      if (!file) {
        return;
      }

      try {
        const { content, name } = await readValidatedFile(file);
        onFileLoad(content, name);
      } catch (error) {
        onError(
          error instanceof Error ? error.message : 'The file could not be read.'
        );
      }
    },
  };

  return {
    isDragging,
    handleFileSelect,
    handleDragEvents,
  };
};
