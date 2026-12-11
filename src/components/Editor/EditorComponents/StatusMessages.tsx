/**
 * Shows file-loading or parsing errors as an ARIA alert so screen readers announce rejected input
 * immediately instead of leaving the editor silently unchanged.
 */
import type { StatusMessagesProps } from '../../../types/components';

export const StatusMessages = ({ error }: StatusMessagesProps) => {
  if (!error) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300"
    >
      <p>{error}</p>
    </div>
  );
};
