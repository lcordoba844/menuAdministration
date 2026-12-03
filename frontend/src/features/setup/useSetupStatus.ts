import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';

import { publicApi } from '@/api/client';
import { SetupApi } from '@/features/setup/setup.api';
import type { SetupStatus } from '@/features/setup/setup.schemas';

export const setupStatusKey = ['setup-status'] as const;

export function useSetupStatus(): UseQueryResult<SetupStatus> {
  return useQuery({
    queryKey: setupStatusKey,
    queryFn: async ({ signal }): Promise<SetupStatus> => {
      return await new SetupApi(publicApi).getStatus(signal);
    },
    staleTime: Infinity,
    refetchOnMount: false,
  });
}
