import type { ReactElement } from 'react';

export function SessionStatus({
  isError,
  onRetry,
  onLogout,
}: {
  isError: boolean;
  onRetry: () => Promise<void>;
  onLogout: () => void;
}): ReactElement {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center">
      {isError ? (
        <>
          <p role="alert">
            Unable to load your account permissions. Please try again.
          </p>
          <button
            type="button"
            className="btn btn-primary mt-4"
            onClick={() => {
              void onRetry();
            }}
          >
            Retry
          </button>
          <button
            type="button"
            className="btn btn-ghost mt-4"
            onClick={onLogout}
          >
            Sign out
          </button>
        </>
      ) : (
        <div role="status">
          <span
            className="loading loading-spinner loading-md"
            aria-hidden="true"
          />
          <p className="mt-3">Loading your account…</p>
        </div>
      )}
    </main>
  );
}
