import type { ReactElement } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { useSnackbar } from '@/components/snackbar-context';
import { MenuForm } from '@/features/menus/components/MenuForm';
import type { SaveMenuInput } from '@/features/menus/menu.schemas';
import { useMenusViewModel } from '@/features/menus/useMenusViewModel';

export function MenuEditorPage(): ReactElement {
  const { id } = useParams<{ id: string }>();
  const viewModel = useMenusViewModel();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const menu = viewModel.menus.find((item) => item.id === id);

  async function save(data: SaveMenuInput): Promise<void> {
    if (viewModel.isLoading) return;
    try {
      if (id) {
        if (!menu || !viewModel.canEditMenu(menu)) return;
        await viewModel.updateMenu({ id, data });
      } else {
        if (!viewModel.canCreateMenu) return;
        await viewModel.createMenu(data);
      }
      showSnackbar('success', id ? 'Menu updated.' : 'Menu created.');
      await navigate('/menus');
    } catch (error) {
      showSnackbar(
        'error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      );
    }
  }

  if (viewModel.loadError)
    return (
      <section className="space-y-4 text-left" role="alert">
        <p className="text-error">Unable to load the menu editor.</p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={viewModel.refresh}
          disabled={viewModel.isLoading}
        >
          Try again
        </button>
        <Link to="/menus" className="btn btn-ghost">
          Back to menus
        </Link>
      </section>
    );
  if (!viewModel.isReady)
    return (
      <div role="status" className="flex justify-center gap-3 py-16">
        <span
          className="loading loading-spinner loading-sm"
          aria-hidden="true"
        />
        Loading menu editor…
      </div>
    );
  if (id && !menu)
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Menu not found</h1>
        <Link to="/menus" className="btn btn-outline">
          Back to menus
        </Link>
      </section>
    );
  if (menu && !viewModel.canEditMenu(menu))
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">
          You do not have permission to edit this menu.
        </h1>
        <Link to="/menus" className="btn btn-outline">
          Back to menus
        </Link>
      </section>
    );

  return (
    <section
      className="space-y-6 text-left"
      aria-labelledby="menu-editor-title"
    >
      <header>
        <h1 id="menu-editor-title" className="text-3xl font-bold">
          {id ? 'Edit menu' : 'Create menu'}
        </h1>
        <p className="mt-3 text-base-content/65">
          Set the delivery date, order deadline, and meal options.
        </p>
      </header>
      <MenuForm
        key={id ?? 'create'}
        menu={menu}
        dietaryRestrictions={viewModel.dietaryRestrictions}
        isSaving={viewModel.isLoading}
        onSave={save}
        onCancel={() => {
          void navigate('/menus');
        }}
      />
    </section>
  );
}
