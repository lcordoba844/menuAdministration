import { ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { ApiError } from '@/api/api-error';
import { useSnackbar } from '@/components/snackbar-context';
import { formatMenuDate } from '@/features/menus/menu.dates';
import { OrderDeletionDialog } from '@/features/orders/components/OrderDeletionDialog';
import { OrderEditorDialog } from '@/features/orders/components/OrderEditorDialog';
import { OrderList } from '@/features/orders/components/OrderList';
import { isOrderingOpen, isOwnOrder } from '@/features/orders/order.rules';
import type { Order, SaveOrderInput } from '@/features/orders/order.schemas';
import { useOrdersViewModel } from '@/features/orders/useOrdersViewModel';

type PageAction =
  { action: 'create' } | { action: 'edit' | 'delete'; order: Order } | null;

function orderErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 409)
    return 'You already have an active order for this menu. Close the dialog to view it.';
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.';
}

function OrdersView({ menuId }: { menuId: string | undefined }): ReactElement {
  const viewModel = useOrdersViewModel(menuId);
  const { menu } = viewModel;
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [pageAction, setPageAction] = useState<PageAction>(null);
  const ownOrder = viewModel.orders.find((order) =>
    isOwnOrder(order, viewModel.userId, viewModel.diner?.id),
  );
  const orderingOpen = menu !== undefined && isOrderingOpen(menu);

  useEffect(() => {
    if (viewModel.loadError) showSnackbar('error', viewModel.loadError.message);
  }, [viewModel.loadError, showSnackbar]);

  async function save(data: SaveOrderInput): Promise<void> {
    if (
      !menu ||
      !viewModel.diner ||
      !pageAction ||
      pageAction.action === 'delete' ||
      viewModel.isLoading
    )
      return;
    if (!isOrderingOpen(menu)) {
      showSnackbar('error', 'The menu ordering deadline has passed.');
      return;
    }
    try {
      if (pageAction.action === 'create') {
        if (ownOrder) {
          showSnackbar(
            'error',
            'You already have an active order for this menu.',
          );
          return;
        }
        await viewModel.createOrder({ menuId: menu.id, data });
      } else {
        if (!isOwnOrder(pageAction.order, viewModel.userId, viewModel.diner.id))
          return;
        await viewModel.updateOrder({
          menuId: menu.id,
          id: pageAction.order.id,
          data,
        });
      }
      showSnackbar(
        'success',
        pageAction.action === 'create' ? 'Order placed.' : 'Order updated.',
      );
      setPageAction(null);
    } catch (error) {
      showSnackbar('error', orderErrorMessage(error));
    }
  }

  async function confirmDelete(): Promise<void> {
    if (
      !menu ||
      !pageAction ||
      pageAction.action !== 'delete' ||
      viewModel.isLoading ||
      !isOwnOrder(pageAction.order, viewModel.userId, viewModel.diner?.id)
    )
      return;
    if (!isOrderingOpen(menu)) {
      showSnackbar('error', 'The menu ordering deadline has passed.');
      return;
    }
    try {
      await viewModel.deleteOrder({ menuId: menu.id, id: pageAction.order.id });
      showSnackbar('success', 'Order cancelled.');
      setPageAction(null);
    } catch (error) {
      showSnackbar('error', orderErrorMessage(error));
    }
  }

  return (
    <section className="space-y-6 text-left" aria-labelledby="orders-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <ClipboardList size={18} aria-hidden="true" />
            Meal orders
          </div>
          <h1 id="orders-title" className="text-3xl font-bold sm:text-4xl">
            Orders
          </h1>
          <p className="mt-3 text-base-content/65">
            Choose a menu to place or manage your order.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={viewModel.refresh}
          disabled={viewModel.isLoading || pageAction !== null}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </header>
      <div className="flex flex-col gap-2">
        <label htmlFor="orders-menu" className="text-sm font-medium">
          Menu
        </label>
        <select
          id="orders-menu"
          value={menuId ?? ''}
          className="select w-full"
          disabled={viewModel.isLoading || pageAction !== null}
          onChange={(event) => {
            void navigate(`/menus/${event.target.value}/orders`);
          }}
        >
          <option value="" disabled>
            Select a menu
          </option>
          {viewModel.menus.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title} — {formatMenuDate(item.date)}
            </option>
          ))}
        </select>
      </div>
      {viewModel.isLoading && pageAction === null && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-16"
        >
          <span
            className="loading loading-spinner loading-sm"
            aria-hidden="true"
          />
          Loading orders…
        </div>
      )}
      {!viewModel.isLoading && viewModel.loadError && (
        <div role="alert" className="rounded-box border border-error/30 p-6">
          <p className="text-error">
            Unable to load orders or the available menu choices.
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
      {viewModel.isReady &&
        !viewModel.loadError &&
        (!viewModel.isLoading || pageAction !== null) &&
        (menu ? (
          <>
            <div>
              <h2 className="text-xl font-semibold">{menu.title}</h2>
              <p className="mt-2 text-sm text-base-content/60">
                Delivery: {formatMenuDate(menu.date)}
              </p>
              <p className="mt-1 text-sm text-base-content/60">
                Order deadline: {new Date(menu.deadlineAt).toLocaleString()}
              </p>
            </div>
            {!orderingOpen && (
              <p role="status" className="alert">
                Ordering is closed. Existing orders remain visible.
              </p>
            )}
            {!viewModel.diner && (
              <p className="text-sm text-base-content/70">
                You need an enabled diner profile to place, change, or cancel
                your order.{' '}
                <Link to="/diners/me" className="link link-primary">
                  Manage my diner profile
                </Link>
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold">
                {menu.createdByUserId === viewModel.userId
                  ? 'All orders for this menu'
                  : 'My orders'}
              </h3>
              <button
                type="button"
                className="btn btn-primary"
                disabled={
                  viewModel.isLoading ||
                  pageAction !== null ||
                  !viewModel.diner ||
                  !orderingOpen ||
                  ownOrder !== undefined
                }
                onClick={() => setPageAction({ action: 'create' })}
              >
                <Plus size={18} aria-hidden="true" />
                Place my order
              </button>
            </div>
            <OrderList
              orders={viewModel.orders}
              menu={menu}
              userId={viewModel.userId}
              dinerId={viewModel.diner?.id}
              disabled={viewModel.isLoading || pageAction !== null}
              onEdit={(order) => setPageAction({ action: 'edit', order })}
              onDelete={(order) => setPageAction({ action: 'delete', order })}
            />
          </>
        ) : (
          <div className="rounded-box border border-dashed border-base-300 p-10 text-center">
            <h2 className="text-lg font-semibold">
              {menuId
                ? 'Menu not found'
                : viewModel.menus.length === 0
                  ? 'No menus available'
                  : 'Select a menu to view its orders'}
            </h2>
            <Link to="/menus" className="btn btn-outline mt-4">
              Browse menus
            </Link>
          </div>
        ))}
      {menu && (
        <OrderEditorDialog
          key={
            pageAction?.action === 'edit'
              ? pageAction.order.id
              : (pageAction?.action ?? 'closed')
          }
          isOpen={
            pageAction?.action === 'create' || pageAction?.action === 'edit'
          }
          order={pageAction?.action === 'edit' ? pageAction.order : undefined}
          menu={menu}
          dietaryRestrictions={viewModel.dietaryRestrictions}
          isSaving={viewModel.isLoading}
          onSave={save}
          onClose={() => setPageAction(null)}
        />
      )}
      <OrderDeletionDialog
        isOpen={pageAction?.action === 'delete'}
        isDeleting={viewModel.isLoading}
        onConfirm={() => {
          void confirmDelete();
        }}
        onClose={() => setPageAction(null)}
      />
    </section>
  );
}

export function OrdersPage(): ReactElement {
  const { menuId } = useParams<{ menuId: string }>();
  return <OrdersView key={menuId ?? 'select'} menuId={menuId} />;
}
