/**
 * Shows file-loading errors as an ARIA alert, so screen readers announce a rejected file at once
 * instead of leaving the editor silently unchanged.
 */
import type { StatusMessagesProps } from '../../../types/components';

export const StatusMessages = ({ error }: StatusMessagesProps) => {
  return (
    <>
      {/* Error Display */}
      {error && (
        <div role="alert" className="mt-4 p-4 border rounded-lg bg-red-50 border-red-200 text-red-700">
          <p className="text-sm">{error}</p>
        </div>
      )}

    </>
  );
};
