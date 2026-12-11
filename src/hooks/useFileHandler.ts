/**
 * Reads a dropped or selected file as text after checking its extension. Failures reach the caller
 * as messages, because only the caller knows where to show them.
 */
import { useState } from 'react';
import { isValidFile, readFileAsText } from '../utils/fileHandler';

interface FileResult {
  content: string;
  name: string;
}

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

type FileLoadHandler = (_content: string, _name: string) => void;
type FileErrorHandler = (_message: string) => void;

interface DragEvents {
  onDragOver: (_event: PreventableEvent) => void;
  onDragLeave: (_event: PreventableEvent) => void;
  onDrop: (_event: FileDropEvent, _onFileLoad: FileLoadHandler, _onError: FileErrorHandler) => Promise<void>;
}

interface UseFileHandlerReturn {
  fileName: string;
  isDragging: boolean;
  handleFileSelect: (_event: FileSelectionEvent, _onFileLoad: FileLoadHandler, _onError: FileErrorHandler) => Promise<void>;
  handleDragEvents: DragEvents;
  resetFile: () => void;
  setFileName: (_name: string) => void;
}

export const useFileHandler = (): UseFileHandlerReturn => {
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleFileRead = async (file: File): Promise<FileResult> => {
    if (!isValidFile(file)) {
      throw new Error('Please select a markdown (.md or .markdown) file.');
    }
    
    const content = await readFileAsText(file);
    return { content, name: file.name };
  };

  const handleFileSelect = async (event: FileSelectionEvent, onFileLoad: FileLoadHandler, onError: FileErrorHandler): Promise<void> => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const { content, name } = await handleFileRead(file);
        setFileName(name);
        onFileLoad(content, name);
      } catch (error) {
        onError(error instanceof Error ? error.message : 'The file could not be read.');
      } finally {
        // Clear the input so choosing the same file again after Clear Input still triggers change.
        event.target.value = '';
      }
    }
  };

  const handleDragEvents: DragEvents = {
    onDragOver: (e: PreventableEvent) => {
      e.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: (e: PreventableEvent) => {
      e.preventDefault();
      setIsDragging(false);
    },
    onDrop: async (e: FileDropEvent, onFileLoad: FileLoadHandler, onError: FileErrorHandler) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const file = files[0];

      if (file) {
        try {
          const { content, name } = await handleFileRead(file);
          setFileName(name);
          onFileLoad(content, name);
        } catch (error) {
          onError(error instanceof Error ? error.message : 'The file could not be read.');
        }
      }
    }
  };

  const resetFile = (): void => {
    setFileName('');
    setIsDragging(false);
  };

  return {
    fileName,
    isDragging,
    handleFileSelect,
    handleDragEvents,
    resetFile,
    setFileName
  };
};
