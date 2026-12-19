import type { Menu } from '@/features/menus/menu.schemas';
import type { Order } from '@/features/orders/order.schemas';

export function isOrderingOpen(menu: Menu, now = Date.now()): boolean {
  return menu.enabled && new Date(menu.deadlineAt).getTime() > now;
}

export function isOwnOrder(
  order: Order,
  userId: string | undefined,
  dinerId: string | undefined,
): boolean {
  return (
    order.enabled &&
    order.targetKind === 'self' &&
    order.placedByUserId === userId &&
    order.targetDinerId === dinerId
  );
}
