import { Plus, RefreshCw, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router';

import { useSnackbar } from '@/components/snackbar-context';
import { MenuDeletionDialog } from '@/features/menus/components/MenuDeletionDialog';
import { MenuList } from '@/features/menus/components/MenuList';
import type { Menu } from '@/features/menus/menu.schemas';
import { useMenusViewModel } from '@/features/menus/useMenusViewModel';

export function MenusPage(): ReactElement {
  const viewModel = useMenusViewModel();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<Menu | null>(null);

  useEffect(() => {
    if (viewModel.loadError) showSnackbar('error', viewModel.loadError.message);
  }, [viewModel.loadError, showSnackbar]);

  async function confirmDelete(): Promise<void> {
    if (
      !deleteTarget ||
      viewModel.isLoading ||
      !viewModel.canDeleteMenu(deleteTarget)
    )
      return;
    try {
      await viewModel.deleteMenu(deleteTarget.id);
      setDeleteTarget(null);
      showSnackbar('success', 'Menu deleted.');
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
    <section className="space-y-6 text-left" aria-labelledby="menus-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <UtensilsCrossed size={18} aria-hidden="true" />
            Meal planning
          </div>
          <h1 id="menus-title" className="text-3xl font-bold sm:text-4xl">
            Menus
          </h1>
          <p className="mt-3 text-base-content/65">
            Browse menus and manage the ones you create.
          </p>
        </div>
        {viewModel.canCreateMenu && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={
              viewModel.isLoading ||
              deleteTarget !== null ||
              viewModel.loadError !== null
            }
            onClick={() => {
              void navigate('/menus/new');
            }}
          >
            <Plus size={18} aria-hidden="true" />
            Create menu
          </button>
        )}
      </header>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Menu directory</h2>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={viewModel.refresh}
          disabled={viewModel.isLoading || deleteTarget !== null}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>
      {viewModel.isLoading && deleteTarget === null && (
        <div role="status" className="flex justify-center gap-3 py-16">
          <span
            className="loading loading-spinner loading-sm"
            aria-hidden="true"
          />
          Loading menus…
        </div>
      )}
      {!viewModel.isLoading && viewModel.loadError && (
        <div role="alert" className="rounded-box border border-error/30 p-6">
          <p className="text-error">
            Unable to load menus or dietary restrictions.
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
      {(!viewModel.isLoading || deleteTarget !== null) && viewModel.isReady && (
        <MenuList
          menus={viewModel.menus}
          canEditMenu={viewModel.canEditMenu}
          canDeleteMenu={viewModel.canDeleteMenu}
          dietaryRestrictions={viewModel.dietaryRestrictions}
          disabled={viewModel.isLoading || deleteTarget !== null}
          onDelete={setDeleteTarget}
        />
      )}
      <MenuDeletionDialog
        menu={deleteTarget ?? undefined}
        isOpen={deleteTarget !== null}
        isDeleting={viewModel.isLoading}
        onConfirm={() => {
          void confirmDelete();
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </section>
  );
}
