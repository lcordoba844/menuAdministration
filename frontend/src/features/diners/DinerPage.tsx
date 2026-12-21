import { Pencil, Plus, RefreshCw, Trash2, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { useSnackbar } from '@/components/snackbar-context';
import { DinerDeletionDialog } from '@/features/diners/components/DinerDeletionDialog';
import { DinerEditorDialog } from '@/features/diners/components/DinerEditorDialog';
import { DinerProfile } from '@/features/diners/components/DinerProfile';
import type { SaveDinerInput } from '@/features/diners/diner.schemas';
import { useDinerViewModel } from '@/features/diners/useDinerViewModel';

export function DinerPage(): ReactElement {
  const { showSnackbar } = useSnackbar();
  const viewModel = useDinerViewModel();
  const [action, setAction] = useState<'create' | 'edit' | 'delete' | null>(
    null,
  );
  const [wasDeleted, setWasDeleted] = useState(false);
  const hasChoices =
    viewModel.offices.length > 0 && viewModel.departments.length > 0;

  useEffect(() => {
    if (viewModel.loadError) showSnackbar('error', viewModel.loadError.message);
  }, [viewModel.loadError, showSnackbar]);

  async function save(data: SaveDinerInput): Promise<void> {
    if (!viewModel.canEditProfile) return;
    if ((action !== 'create' && action !== 'edit') || viewModel.isLoading)
      return;
    try {
      if (action === 'create') await viewModel.createDiner(data);
      else await viewModel.updateDiner(data);
      showSnackbar(
        'success',
        action === 'create'
          ? 'Diner profile created.'
          : 'Diner profile updated.',
      );
      setAction(null);
    } catch (error) {
      showSnackbar(
        'error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      );
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!viewModel.canDeleteProfile) return;
    if (action !== 'delete' || viewModel.isLoading) return;
    try {
      await viewModel.deleteDiner();
      setWasDeleted(true);
      setAction(null);
      showSnackbar('success', 'Diner profile deleted.');
    } catch (error) {
      showSnackbar(
        'error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      );
    }
  }

  return (
    <section className="space-y-6 text-left" aria-labelledby="diner-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <UserRound size={18} aria-hidden="true" />
            My account
          </div>
          <h1 id="diner-title" className="text-3xl font-bold sm:text-4xl">
            My diner profile
          </h1>
          <p className="mt-3 text-base-content/65">
            Manage your name, office, department, and dietary restrictions.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={viewModel.refresh}
          disabled={viewModel.isLoading || action !== null}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </header>
      {viewModel.isLoading && action === null && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-16"
        >
          <span
            className="loading loading-spinner loading-sm"
            aria-hidden="true"
          />
          Loading diner profile…
        </div>
      )}
      {!viewModel.isLoading && viewModel.loadError && action === null && (
        <div
          role="alert"
          className="rounded-box border border-error/30 bg-base-100 p-6"
        >
          <p className="text-error">
            Unable to load your profile or its available choices.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm mt-4"
            onClick={viewModel.refresh}
          >
            Try again
          </button>
        </div>
      )}
      {(!viewModel.isLoading || action !== null) &&
        !viewModel.loadError &&
        (viewModel.diner ? (
          <>
            <DinerProfile
              diner={viewModel.diner}
              offices={viewModel.offices}
              departments={viewModel.departments}
              dietaryRestrictions={viewModel.dietaryRestrictions}
            />
            <div className="flex flex-wrap justify-end gap-2">
              {viewModel.canEditProfile && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAction('edit')}
                  disabled={
                    viewModel.isLoading || action !== null || !hasChoices
                  }
                >
                  <Pencil size={16} aria-hidden="true" />
                  Edit profile
                </button>
              )}
              {viewModel.canDeleteProfile && (
                <button
                  type="button"
                  className="btn btn-outline btn-error"
                  onClick={() => setAction('delete')}
                  disabled={viewModel.isLoading || action !== null}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete profile
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
            <h2 className="text-lg font-semibold">
              {wasDeleted ? 'Diner profile deleted' : 'No diner profile yet'}
            </h2>
            <p className="mt-2 text-sm text-base-content/60">
              {wasDeleted
                ? 'This account cannot create another diner profile from the application.'
                : 'Create your profile to use it when placing meal orders.'}
            </p>
            {!wasDeleted && viewModel.canEditProfile && (
              <button
                type="button"
                className="btn btn-primary mt-5"
                onClick={() => setAction('create')}
                disabled={viewModel.isLoading || action !== null || !hasChoices}
              >
                <Plus size={18} aria-hidden="true" />
                Create profile
              </button>
            )}
          </div>
        ))}
      {!viewModel.isLoading &&
        !viewModel.loadError &&
        !hasChoices &&
        !wasDeleted && (
          <p role="status" className="text-sm text-base-content/60">
            An enabled office and department must be available before you can
            save a profile.
          </p>
        )}
      <DinerEditorDialog
        key={action ?? 'closed'}
        isOpen={action === 'create' || action === 'edit'}
        diner={action === 'edit' ? (viewModel.diner ?? undefined) : undefined}
        offices={viewModel.offices}
        departments={viewModel.departments}
        dietaryRestrictions={viewModel.dietaryRestrictions}
        isSaving={viewModel.isLoading}
        onSave={save}
        onClose={() => setAction(null)}
      />
      <DinerDeletionDialog
        isOpen={action === 'delete'}
        isDeleting={viewModel.isLoading}
        onConfirm={() => {
          void confirmDelete();
        }}
        onClose={() => setAction(null)}
      />
    </section>
  );
}
