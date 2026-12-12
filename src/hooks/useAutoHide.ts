/**
 * Tracks pointer and keyboard activity so the viewer header can hide during idle presentation
 * periods when auto-hide is enabled. Passing `timeout: 0` disables idle hiding while keeping the
 * controls visible (for example, while a popover menu or export is active).
 */
import { useState, useEffect, useCallback, useRef } from 'react';

interface UseAutoHideOptions {
  timeout?: number;
  initiallyVisible?: boolean;
}

interface UseAutoHideReturn {
  isVisible: boolean;
}

export const useAutoHide = ({
  timeout = 5000,
  initiallyVisible = true,
}: UseAutoHideOptions = {}): UseAutoHideReturn => {
  const [isVisible, setIsVisible] = useState(initiallyVisible);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExistingTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const resetTimer = useCallback(() => {
    clearExistingTimeout();
    setIsVisible(true);

    if (timeout > 0) {
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, timeout);
    }
  }, [timeout, clearExistingTimeout]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'];
    events.forEach((event) => {
      document.addEventListener(event, resetTimer, { passive: true });
    });

    resetTimer();

    return () => {
      clearExistingTimeout();
      events.forEach((event) => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [resetTimer, clearExistingTimeout]);

  return { isVisible };
};
