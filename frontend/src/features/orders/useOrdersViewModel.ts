import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { ApiError } from '@/api/api-error';
import { useAuth } from '@/auth/auth-context';
import { DietaryRestrictionApi } from '@/features/dietary-restrictions/dietary-restriction.api';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { DinerApi } from '@/features/diners/diner.api';
import type { Diner } from '@/features/diners/diner.schemas';
import { MenuApi } from '@/features/menus/menu.api';
import type { Menu } from '@/features/menus/menu.schemas';
import { OrderApi } from '@/features/orders/order.api';
import type { Order, SaveOrderInput } from '@/features/orders/order.schemas';

interface OrdersViewModel {
  menus: Menu[];
  menu: Menu | undefined;
  diner: Diner | null;
  orders: Order[];
  dietaryRestrictions: DietaryRestriction[];
  userId: string | undefined;
  isLoading: boolean;
  isReady: boolean;
  loadError: Error | null;
  refresh: () => void;
  createOrder: (params: {
    menuId: string;
    data: SaveOrderInput;
  }) => Promise<Order>;
  updateOrder: (params: {
    menuId: string;
    id: string;
    data: SaveOrderInput;
  }) => Promise<Order>;
  deleteOrder: (params: { menuId: string; id: string }) => Promise<void>;
}

export function useOrdersViewModel(menuId?: string): OrdersViewModel {
  const { api, user } = useAuth();
  const menuApi = useMemo(() => new MenuApi(api), [api]);
  const dinerApi = useMemo(() => new DinerApi(api), [api]);
  const orderApi = useMemo(() => new OrderApi(api), [api]);
  const dietaryRestrictionApi = useMemo(
    () => new DietaryRestrictionApi(api),
    [api],
  );
  const queryClient = useQueryClient();
  const menus = useQuery({
    queryKey: ['menus'],
    queryFn: ({ signal }): Promise<Menu[]> => menuApi.getAll(signal),
  });
  const profile = useQuery({
    queryKey: ['diner', 'me'],
    queryFn: ({ signal }): Promise<Diner | null> => dinerApi.getMe(signal),
  });
  const menu = menus.data?.find((item) => item.id === menuId);
  const listKey = ['orders', menuId] as const;
  const list = useQuery({
    queryKey: listKey,
    enabled: menu !== undefined,
    queryFn: ({ signal }): Promise<Order[]> => {
      if (!menu) throw new Error('Select a menu.');
      return orderApi.getAll(menu.id, signal);
    },
  });
  const restrictions = useQuery({
    queryKey: ['dietary-restrictions'],
    enabled: menu !== undefined,
    queryFn: ({ signal }): Promise<DietaryRestriction[]> =>
      dietaryRestrictionApi.getAll(signal),
  });

  const creation = useMutation({
    mutationFn: (params: {
      menuId: string;
      data: SaveOrderInput;
    }): Promise<Order> => orderApi.create(params),
    onSuccess: async (created): Promise<void> => {
      const key = ['orders', created.menuId];
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Order[]>(key, (previous = []) => [
        created,
        ...previous.filter((item) => item.id !== created.id),
      ]);
    },
    onError: async (error, params): Promise<void> => {
      if (error instanceof ApiError && error.status === 409)
        await queryClient.invalidateQueries({
          queryKey: ['orders', params.menuId],
        });
    },
  });
  const update = useMutation({
    mutationFn: (params: {
      menuId: string;
      id: string;
      data: SaveOrderInput;
    }): Promise<Order> => orderApi.update(params),
    onSuccess: async (updated): Promise<void> => {
      const key = ['orders', updated.menuId];
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Order[]>(key, (previous = []) =>
        previous.map((item) => (item.id === updated.id ? updated : item)),
      );
    },
  });
  const deletion = useMutation({
    mutationFn: (params: { menuId: string; id: string }): Promise<void> =>
      orderApi.delete(params),
    onSuccess: async (
      _result,
      { menuId: deletedMenuId, id },
    ): Promise<void> => {
      const key = ['orders', deletedMenuId];
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Order[]>(key, (previous = []) =>
        previous.filter((item) => item.id !== id),
      );
    },
  });

  function refresh(): void {
    void menus.refetch({ throwOnError: false });
    void profile.refetch({ throwOnError: false });
    if (menu) {
      void list.refetch({ throwOnError: false });
      void restrictions.refetch({ throwOnError: false });
    }
  }

  return {
    menus: menus.data ?? [],
    menu,
    diner: profile.data ?? null,
    orders: list.data ?? [],
    dietaryRestrictions: restrictions.data ?? [],
    userId: user?.id,
    isReady:
      menus.data !== undefined &&
      profile.data !== undefined &&
      (!menu || (list.data !== undefined && restrictions.data !== undefined)),
    isLoading:
      menus.isPending ||
      menus.isFetching ||
      profile.isPending ||
      profile.isFetching ||
      (menu !== undefined &&
        (list.isPending ||
          list.isFetching ||
          restrictions.isPending ||
          restrictions.isFetching)) ||
      creation.isPending ||
      update.isPending ||
      deletion.isPending,
    loadError:
      menus.error ??
      profile.error ??
      (menu ? (list.error ?? restrictions.error) : null),
    refresh,
    createOrder: (params: {
      menuId: string;
      data: SaveOrderInput;
    }): Promise<Order> => creation.mutateAsync(params),
    updateOrder: (params: {
      menuId: string;
      id: string;
      data: SaveOrderInput;
    }): Promise<Order> => update.mutateAsync(params),
    deleteOrder: (params: { menuId: string; id: string }): Promise<void> =>
      deletion.mutateAsync(params),
  };
}
