import type { ReactElement } from 'react';
import { FormProvider } from 'react-hook-form';
import { Navigate } from 'react-router';

import { useAuth } from '@/auth/auth-context';
import { useSnackbar } from '@/components/snackbar-context';
import { SetupWizard } from '@/features/setup/components/SetupWizard';
import type { CompleteSetupRequest } from '@/features/setup/setup.schemas';
import { useSetupViewModel } from '@/features/setup/useSetupViewModel';

export function SetupPage(): ReactElement {
  const { status } = useAuth();
  const { showSnackbar } = useSnackbar();
  const viewModel = useSetupViewModel();

  async function save(input: CompleteSetupRequest): Promise<void> {
    if (viewModel.isLoading) return;
    try {
      await viewModel.completeSetup(input);
    } catch (error) {
      showSnackbar(
        'error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      );
    }
  }

  if (!viewModel.setupRequired) {
    return (
      <Navigate to={status === 'authenticated' ? '/' : '/login'} replace />
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12 sm:py-20">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-6">
          <h1 className="text-3xl font-bold">Platform Setup</h1>
          <FormProvider {...viewModel.form}>
            <SetupWizard
              rules={viewModel.rules}
              isSaving={viewModel.isLoading}
              onSave={save}
            />
          </FormProvider>
        </div>
      </div>
    </main>
  );
}
