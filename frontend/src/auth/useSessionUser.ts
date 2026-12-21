import { QueryClient, useQuery } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';
import { useCallback, useMemo, useState } from 'react';

import { AuthApi } from '@/auth/auth.api';
import type { SessionUser } from '@/auth/auth.schemas';

export function useSessionUser(
  api: AxiosInstance,
  userId: string | undefined,
  sessionGeneration: number,
): {
  user: SessionUser | null;
  isError: boolean;
  refreshSession: () => Promise<void>;
} {
  const [client] = useState(() => new QueryClient());
  const authApi = useMemo(() => new AuthApi(api), [api]);
  const { data, isError, refetch } = useQuery(
    {
      queryKey: ['session', sessionGeneration, userId],
      enabled: !!userId,
      queryFn: async ({ signal }): Promise<SessionUser> => {
        const user = await authApi.getMe(signal);
        if (user.id !== userId)
          throw new Error('The server returned an invalid session.');
        return user;
      },
      gcTime: 0,
      retry: false,
      networkMode: 'always',
    },
    client,
  );

  const refreshSession = useCallback(async (): Promise<void> => {
    if (userId) await refetch({ cancelRefetch: false });
  }, [userId, refetch]);

  return { user: data ?? null, isError, refreshSession };
}
