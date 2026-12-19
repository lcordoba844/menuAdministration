import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuth } from '@/auth/auth-context';
import { DietaryRestrictionApi } from '@/features/dietary-restrictions/dietary-restriction.api';
import type {
  DietaryRestriction,
  SaveDietaryRestrictionInput,
} from '@/features/dietary-restrictions/dietary-restriction.schemas';

const listKey = ['dietary-restrictions'] as const;

interface DietaryRestrictionsViewModel {
  dietaryRestrictions: DietaryRestriction[];
  isLoading: boolean;
  loadError: Error | null;
  refresh: () => void;
  createDietaryRestriction: (
    data: SaveDietaryRestrictionInput,
  ) => Promise<DietaryRestriction>;
  updateDietaryRestriction: (params: {
    id: string;
    data: SaveDietaryRestrictionInput;
  }) => Promise<DietaryRestriction>;
  deleteDietaryRestriction: (id: string) => Promise<void>;
}

export function useDietaryRestrictionsViewModel(): DietaryRestrictionsViewModel {
  const { api } = useAuth();
  const dietaryRestrictionApi = useMemo(
    () => new DietaryRestrictionApi(api),
    [api],
  );
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: listKey,
    queryFn: async ({ signal }): Promise<DietaryRestriction[]> => {
      return await dietaryRestrictionApi.getAll(signal);
    },
  });

  const creation = useMutation({
    mutationFn: async (
      data: SaveDietaryRestrictionInput,
    ): Promise<DietaryRestriction> => {
      return await dietaryRestrictionApi.create(data);
    },
    onSuccess: async (created): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<DietaryRestriction[]>(
        listKey,
        (previous = []) => [
          created,
          ...previous.filter((item) => item.id !== created.id),
        ],
      );
    },
  });

  const update = useMutation({
    mutationFn: async (params: {
      id: string;
      data: SaveDietaryRestrictionInput;
    }): Promise<DietaryRestriction> => {
      return await dietaryRestrictionApi.update(params);
    },
    onSuccess: async (updated): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<DietaryRestriction[]>(listKey, (previous = []) =>
        previous.map((item) => (item.id === updated.id ? updated : item)),
      );
    },
  });

  const deletion = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await dietaryRestrictionApi.delete(id);
    },
    onSuccess: async (_result, id): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<DietaryRestriction[]>(listKey, (previous = []) =>
        previous.filter((item) => item.id !== id),
      );
    },
  });

  async function createDietaryRestriction(
    data: SaveDietaryRestrictionInput,
  ): Promise<DietaryRestriction> {
    return await creation.mutateAsync(data);
  }

  async function updateDietaryRestriction(params: {
    id: string;
    data: SaveDietaryRestrictionInput;
  }): Promise<DietaryRestriction> {
    return await update.mutateAsync(params);
  }

  async function deleteDietaryRestriction(id: string): Promise<void> {
    await deletion.mutateAsync(id);
  }

  function refresh(): void {
    void list.refetch({ throwOnError: false });
  }

  const isLoading =
    list.isPending ||
    list.isFetching ||
    creation.isPending ||
    update.isPending ||
    deletion.isPending;

  return {
    dietaryRestrictions: list.data ?? [],
    isLoading,
    loadError: list.error,
    refresh,
    createDietaryRestriction,
    updateDietaryRestriction,
    deleteDietaryRestriction,
  };
}
