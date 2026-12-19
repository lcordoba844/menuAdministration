import { Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';

import type { Menu } from '@/features/menus/menu.schemas';
import { isOrderingOpen, isOwnOrder } from '@/features/orders/order.rules';
import type { Order } from '@/features/orders/order.schemas';

interface OrderListProps {
  orders: Order[];
  menu: Menu;
  userId: string | undefined;
  dinerId: string | undefined;
  disabled: boolean;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
}

export function OrderList({
  orders,
  menu,
  userId,
  dinerId,
  disabled,
  onEdit,
  onDelete,
}: OrderListProps): ReactElement {
  if (orders.length === 0)
    return (
      <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center">
        <h3 className="font-semibold">No orders yet</h3>
      </div>
    );

  return (
    <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100 shadow-sm">
      <table className="table">
        <caption className="sr-only">Orders for {menu.title}</caption>
        <thead>
          <tr>
            <th scope="col">Diner</th>
            <th scope="col">Meal choice</th>
            <th scope="col">Comment</th>
            <th scope="col" className="text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const ownOrder = isOwnOrder(order, userId, dinerId);
            const canEdit = ownOrder && isOrderingOpen(menu);
            return (
              <tr key={order.id}>
                <td className="font-medium">
                  {order.targetDinerName ??
                    order.targetGuestName ??
                    'Unavailable diner'}
                  {ownOrder && <span className="ml-2 badge badge-sm">You</span>}
                </td>
                <td>
                  {order.menuOptionId === null
                    ? 'No meal'
                    : (menu.options.find(
                        (option) => option.id === order.menuOptionId,
                      )?.name ?? 'Unavailable option')}
                </td>
                <td className="whitespace-pre-wrap wrap-break-words">
                  {order.comment}
                </td>
                <td>
                  <div className="flex justify-end gap-1">
                    {ownOrder && (
                      <>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          aria-label="Edit my order"
                          disabled={disabled || !canEdit}
                          onClick={() => onEdit(order)}
                        >
                          <Pencil size={16} aria-hidden="true" />
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-error"
                          aria-label="Cancel my order"
                          disabled={disabled || !canEdit}
                          onClick={() => onDelete(order)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          <span className="hidden sm:inline">Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
