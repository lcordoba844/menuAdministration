import { Salad, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

import { useSnackbar } from '@/components/snackbar-context';
import { DietaryRestrictionDeletionDialog } from '@/features/dietary-restrictions/components/DietaryRestrictionDeletionDialog';
import { DietaryRestrictionEditorDialog } from '@/features/dietary-restrictions/components/DietaryRestrictionEditorDialog';
import { DietaryRestrictionList } from '@/features/dietary-restrictions/components/DietaryRestrictionList';
import type {
  DietaryRestriction,
  SaveDietaryRestrictionInput,
} from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { useDietaryRestrictionsViewModel } from '@/features/dietary-restrictions/useDietaryRestrictionsViewModel';

type PageAction =
  | { action: 'create' }
  | { action: 'edit'; dietaryRestriction: DietaryRestriction }
  | { action: 'delete'; dietaryRestriction: DietaryRestriction }
  | null;

export function DietaryRestrictionsPage(): ReactElement {
  const { showSnackbar } = useSnackbar();
  const viewModel = useDietaryRestrictionsViewModel();
  const [pageAction, setPageAction] = useState<PageAction>(null);
  const hasLoadError = viewModel.loadError !== null;

  useEffect(() => {
    if (viewModel.loadError) showSnackbar('error', viewModel.loadError.message);
  }, [viewModel.loadError, showSnackbar]);

  async function save(data: SaveDietaryRestrictionInput): Promise<void> {
    if (!pageAction || pageAction.action === 'delete' || viewModel.isLoading)
      return;
    try {
      if (pageAction.action === 'create') {
        await viewModel.createDietaryRestriction(data);
        showSnackbar('success', 'Dietary restriction created.');
      } else if (pageAction.action === 'edit') {
        await viewModel.updateDietaryRestriction({
          id: pageAction.dietaryRestriction.id,
          data,
        });
        showSnackbar('success', 'Dietary restriction updated.');
      }
      setPageAction(null);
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
    if (!pageAction || pageAction.action !== 'delete' || viewModel.isLoading)
      return;
    try {
      await viewModel.deleteDietaryRestriction(
        pageAction.dietaryRestriction.id,
      );
      showSnackbar('success', 'Dietary restriction deleted.');
      setPageAction(null);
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
    <section
      className="space-y-6 text-left"
      aria-labelledby="dietary-restrictions-title"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <Salad size={18} aria-hidden="true" />
            Administration
          </div>
          <h1
            id="dietary-restrictions-title"
            className="text-3xl font-bold sm:text-4xl"
          >
            Dietary restrictions
          </h1>
          <p className="mt-3 text-base-content/65">
            Manage dietary restrictions for diners and menu options.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setPageAction({ action: 'create' })}
          disabled={viewModel.isLoading || pageAction !== null}
        >
          <Plus size={18} aria-hidden="true" />
          Create dietary restriction
        </button>
      </header>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          Dietary restriction directory
          {(!viewModel.isLoading || pageAction !== null) &&
            viewModel.dietaryRestrictions.length > 0 && (
              <span className="badge badge-neutral badge-sm">
                {viewModel.dietaryRestrictions.length}
              </span>
            )}
        </h2>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={viewModel.refresh}
          disabled={viewModel.isLoading || pageAction !== null}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>
      {viewModel.isLoading && pageAction === null && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-box border border-base-300 bg-base-100 py-16 text-base-content/60"
        >
          <span
            className="loading loading-spinner loading-sm"
            aria-hidden="true"
          />
          Loading dietary restrictions…
        </div>
      )}
      {!viewModel.isLoading && hasLoadError && pageAction === null && (
        <div
          role="alert"
          className="rounded-box border border-error/30 bg-base-100 p-6"
        >
          <p className="text-error">
            Unable to load dietary restrictions. Please try again.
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
      {(!viewModel.isLoading || pageAction !== null) &&
        (viewModel.dietaryRestrictions.length > 0 ||
          !hasLoadError ||
          pageAction !== null) && (
          <DietaryRestrictionList
            dietaryRestrictions={viewModel.dietaryRestrictions}
            disabled={viewModel.isLoading || pageAction !== null}
            onCreate={() => setPageAction({ action: 'create' })}
            onEdit={(dietaryRestriction) =>
              setPageAction({ action: 'edit', dietaryRestriction })
            }
            onDelete={(dietaryRestriction) =>
              setPageAction({ action: 'delete', dietaryRestriction })
            }
          />
        )}
      <DietaryRestrictionEditorDialog
        key={
          pageAction?.action === 'edit'
            ? pageAction.dietaryRestriction.id
            : (pageAction?.action ?? 'closed')
        }
        isOpen={
          pageAction?.action === 'create' || pageAction?.action === 'edit'
        }
        dietaryRestriction={
          pageAction?.action === 'edit'
            ? pageAction.dietaryRestriction
            : undefined
        }
        isSaving={viewModel.isLoading}
        onSave={save}
        onClose={() => setPageAction(null)}
      />
      <DietaryRestrictionDeletionDialog
        isOpen={pageAction?.action === 'delete'}
        dietaryRestriction={
          pageAction?.action === 'delete'
            ? pageAction.dietaryRestriction
            : undefined
        }
        isDeleting={viewModel.isLoading}
        onConfirm={() => {
          void confirmDelete();
        }}
        onClose={() => setPageAction(null)}
      />
    </section>
  );
}
