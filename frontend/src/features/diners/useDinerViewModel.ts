import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuth } from '@/auth/auth-context';
import { Permission } from '@/auth/permissions';
import { DepartmentApi } from '@/features/departments/department.api';
import type { Department } from '@/features/departments/department.schemas';
import { DietaryRestrictionApi } from '@/features/dietary-restrictions/dietary-restriction.api';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { DinerApi } from '@/features/diners/diner.api';
import type { Diner, SaveDinerInput } from '@/features/diners/diner.schemas';
import { OfficeApi } from '@/features/offices/office.api';
import type { Office } from '@/features/offices/office.schemas';

const profileKey = ['diner', 'me'] as const;

interface DinerViewModel {
  diner: Diner | null;
  canEditProfile: boolean;
  canDeleteProfile: boolean;
  offices: Office[];
  departments: Department[];
  dietaryRestrictions: DietaryRestriction[];
  isLoading: boolean;
  loadError: Error | null;
  refresh: () => void;
  createDiner: (data: SaveDinerInput) => Promise<Diner>;
  updateDiner: (data: SaveDinerInput) => Promise<Diner>;
  deleteDiner: () => Promise<void>;
}

export function useDinerViewModel(): DinerViewModel {
  const { api, hasPermission } = useAuth();
  const dinerApi = useMemo(() => new DinerApi(api), [api]);
  const officeApi = useMemo(() => new OfficeApi(api), [api]);
  const departmentApi = useMemo(() => new DepartmentApi(api), [api]);
  const dietaryRestrictionApi = useMemo(
    () => new DietaryRestrictionApi(api),
    [api],
  );
  const queryClient = useQueryClient();

  const profile = useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }): Promise<Diner | null> => dinerApi.getMe(signal),
  });
  const offices = useQuery({
    queryKey: ['offices'],
    queryFn: ({ signal }): Promise<Office[]> => officeApi.getAll(signal),
  });
  const departments = useQuery({
    queryKey: ['departments'],
    queryFn: ({ signal }): Promise<Department[]> =>
      departmentApi.getAll(signal),
  });
  const dietaryRestrictions = useQuery({
    queryKey: ['dietary-restrictions'],
    queryFn: ({ signal }): Promise<DietaryRestriction[]> =>
      dietaryRestrictionApi.getAll(signal),
  });

  async function storeProfile(diner: Diner | null): Promise<void> {
    await queryClient.cancelQueries({ queryKey: profileKey });
    queryClient.setQueryData<Diner | null>(profileKey, diner);
  }

  const creation = useMutation({
    mutationFn: (data: SaveDinerInput): Promise<Diner> => dinerApi.create(data),
    onSuccess: storeProfile,
  });
  const update = useMutation({
    mutationFn: (data: SaveDinerInput): Promise<Diner> => dinerApi.update(data),
    onSuccess: storeProfile,
  });
  const deletion = useMutation({
    mutationFn: (): Promise<void> => dinerApi.delete(),
    onSuccess: (): Promise<void> => storeProfile(null),
  });

  function refresh(): void {
    void profile.refetch({ throwOnError: false });
    void offices.refetch({ throwOnError: false });
    void departments.refetch({ throwOnError: false });
    void dietaryRestrictions.refetch({ throwOnError: false });
  }

  return {
    diner: profile.data ?? null,
    canEditProfile: hasPermission(Permission.EditOwnDinerProfile),
    canDeleteProfile: hasPermission(Permission.DeleteOwnDinerProfile),
    offices: offices.data ?? [],
    departments: departments.data ?? [],
    dietaryRestrictions: dietaryRestrictions.data ?? [],
    isLoading:
      profile.isPending ||
      profile.isFetching ||
      offices.isPending ||
      offices.isFetching ||
      departments.isPending ||
      departments.isFetching ||
      dietaryRestrictions.isPending ||
      dietaryRestrictions.isFetching ||
      creation.isPending ||
      update.isPending ||
      deletion.isPending,
    loadError:
      profile.error ??
      offices.error ??
      departments.error ??
      dietaryRestrictions.error,
    refresh,
    createDiner: (data: SaveDinerInput): Promise<Diner> =>
      creation.mutateAsync(data),
    updateDiner: (data: SaveDinerInput): Promise<Diner> =>
      update.mutateAsync(data),
    deleteDiner: (): Promise<void> => deletion.mutateAsync(),
  };
}
