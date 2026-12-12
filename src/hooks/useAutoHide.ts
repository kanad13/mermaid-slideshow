/**
 * Tracks pointer and keyboard activity so the viewer header can hide during idle presentation
 * periods when auto-hide is enabled. Passing `timeout <= 0` keeps controls visible without
 * attaching document-level activity listeners.
 */
import { useState, useEffect, useCallback, useRef } from 'react';

interface UseAutoHideOptions {
  timeout?: number;
}

interface UseAutoHideReturn {
  isVisible: boolean;
}

export const useAutoHide = ({
  timeout = 5000,
}: UseAutoHideOptions = {}): UseAutoHideReturn => {
  const [isVisible, setIsVisible] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExistingTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearExistingTimeout();
    setIsVisible(true);

    if (timeout <= 0) {
      return undefined;
    }

    const resetTimer = () => {
      clearExistingTimeout();
      setIsVisible(true);
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, timeout);
    };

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
  }, [timeout, clearExistingTimeout]);

  return { isVisible };
};
