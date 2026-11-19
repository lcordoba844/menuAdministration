import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { useSnackbar } from '@/components/snackbar-context';
import { useSetupStatus } from '@/features/setup/useSetupStatus';

export function SetupGate(): ReactElement {
  const { pathname } = useLocation();
  const { showSnackbar } = useSnackbar();
  const status = useSetupStatus();

  useEffect(() => {
    if (status.error) showSnackbar('error', status.error.message);
  }, [status.error, showSnackbar]);

  if (status.isPending) {
    return (
      <main
        className="flex min-h-screen items-center justify-center"
        role="status"
      >
        <span
          className="loading loading-spinner loading-md"
          aria-hidden="true"
        />
        <span className="sr-only">Loading…</span>
      </main>
    );
  }

  if (status.isError && status.data === undefined) {
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <p role="alert">Unable to load the application. Please try again.</p>
        <button
          className="btn btn-primary mt-4"
          disabled={status.isFetching}
          onClick={() => void status.refetch({ throwOnError: false })}
        >
          Retry
        </button>
      </main>
    );
  }

  if (status.data?.setupRequired && pathname !== '/setup') {
    return <Navigate to="/setup" replace />;
  }

  return <Outlet />;
}
