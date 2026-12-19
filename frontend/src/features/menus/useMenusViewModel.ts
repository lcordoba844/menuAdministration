import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuth } from '@/auth/auth-context';
import { DietaryRestrictionApi } from '@/features/dietary-restrictions/dietary-restriction.api';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { MenuApi } from '@/features/menus/menu.api';
import type { Menu, SaveMenuInput } from '@/features/menus/menu.schemas';

const listKey = ['menus'] as const;

interface MenusViewModel {
  menus: Menu[];
  dietaryRestrictions: DietaryRestriction[];
  userId: string | undefined;
  isLoading: boolean;
  isReady: boolean;
  loadError: Error | null;
  refresh: () => void;
  createMenu: (data: SaveMenuInput) => Promise<Menu>;
  updateMenu: (params: { id: string; data: SaveMenuInput }) => Promise<Menu>;
  deleteMenu: (id: string) => Promise<void>;
}

export function useMenusViewModel(): MenusViewModel {
  const { api, user } = useAuth();
  const menuApi = useMemo(() => new MenuApi(api), [api]);
  const dietaryRestrictionApi = useMemo(
    () => new DietaryRestrictionApi(api),
    [api],
  );
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: listKey,
    queryFn: ({ signal }): Promise<Menu[]> => menuApi.getAll(signal),
  });
  const restrictions = useQuery({
    queryKey: ['dietary-restrictions'],
    queryFn: ({ signal }): Promise<DietaryRestriction[]> =>
      dietaryRestrictionApi.getAll(signal),
  });
  const creation = useMutation({
    mutationFn: (data: SaveMenuInput): Promise<Menu> => menuApi.create(data),
    onSuccess: async (created): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<Menu[]>(listKey, (previous = []) => [
        created,
        ...previous.filter((item) => item.id !== created.id),
      ]);
    },
  });
  const update = useMutation({
    mutationFn: (params: { id: string; data: SaveMenuInput }): Promise<Menu> =>
      menuApi.update(params),
    onSuccess: async (updated): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<Menu[]>(listKey, (previous = []) =>
        previous.map((item) => (item.id === updated.id ? updated : item)),
      );
      await queryClient.invalidateQueries({ queryKey: ['orders', updated.id] });
    },
  });
  const deletion = useMutation({
    mutationFn: (id: string): Promise<void> => menuApi.delete(id),
    onSuccess: async (_result, id): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<Menu[]>(listKey, (previous = []) =>
        previous.filter((item) => item.id !== id),
      );
      await queryClient.invalidateQueries({
        queryKey: ['orders', id],
        refetchType: 'none',
      });
    },
  });

  function refresh(): void {
    void list.refetch({ throwOnError: false });
    void restrictions.refetch({ throwOnError: false });
  }

  return {
    menus: list.data ?? [],
    dietaryRestrictions: restrictions.data ?? [],
    userId: user?.id,
    isReady: list.data !== undefined && restrictions.data !== undefined,
    isLoading:
      list.isPending ||
      list.isFetching ||
      restrictions.isPending ||
      restrictions.isFetching ||
      creation.isPending ||
      update.isPending ||
      deletion.isPending,
    loadError: list.error ?? restrictions.error,
    refresh,
    createMenu: (data: SaveMenuInput): Promise<Menu> =>
      creation.mutateAsync(data),
    updateMenu: (params: { id: string; data: SaveMenuInput }): Promise<Menu> =>
      update.mutateAsync(params),
    deleteMenu: (id: string): Promise<void> => deletion.mutateAsync(id),
  };
}
