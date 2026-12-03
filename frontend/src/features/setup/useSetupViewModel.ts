import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';

import { publicApi } from '@/api/client';
import { SetupApi } from '@/features/setup/setup.api';
import { setupFormSchema } from '@/features/setup/setup.schemas';
import type {
  CompleteSetupRequest,
  CompleteSetupResponse,
  SetupFormValues,
  SetupStatus,
} from '@/features/setup/setup.schemas';
import {
  setupStatusKey,
  useSetupStatus,
} from '@/features/setup/useSetupStatus';

interface SetupViewModel {
  form: UseFormReturn<SetupFormValues>;
  setupRequired: boolean | undefined;
  isLoading: boolean;
  completeSetup: (input: CompleteSetupRequest) => Promise<void>;
}

export function useSetupViewModel(): SetupViewModel {
  const setupApi = useMemo(() => new SetupApi(publicApi), []);
  const queryClient = useQueryClient();
  const status = useSetupStatus();
  const form = useForm<SetupFormValues>({
    resolver: zodResolver(setupFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldUnregister: false,
    defaultValues: {
      language: 'en',
      email: '',
      password: '',
      confirmation: '',
    },
  });
  const password = useWatch({ control: form.control, name: 'password' });
  const { getFieldState, trigger } = form;
  useEffect(() => {
    const confirmation = getFieldState('confirmation');
    if (confirmation.isTouched || confirmation.invalid) {
      void trigger('confirmation');
    }
  }, [password, getFieldState, trigger]);

  const completion = useMutation({
    mutationFn: async (
      input: CompleteSetupRequest,
    ): Promise<CompleteSetupResponse> => {
      return await setupApi.complete(input);
    },
    onSuccess: async (): Promise<void> => {
      await queryClient.cancelQueries({ queryKey: setupStatusKey });
      queryClient.setQueryData<SetupStatus>(setupStatusKey, {
        setupRequired: false,
      });
    },
    onError: async (): Promise<void> => {
      await status.refetch({ throwOnError: false });
    },
  });

  async function completeSetup(input: CompleteSetupRequest): Promise<void> {
    await completion.mutateAsync(input);
  }

  const isLoading =
    status.isPending || status.isFetching || completion.isPending;

  return {
    form,
    setupRequired: status.data?.setupRequired,
    isLoading,
    completeSetup,
  };
}
