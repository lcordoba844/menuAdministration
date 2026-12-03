import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';

import { useAuth } from '@/auth/auth-context';
import { loginRequestSchema } from '@/auth/auth.schemas';
import type { LoginRequest } from '@/auth/auth.schemas';

interface LoginViewModel {
  status: 'authenticated' | 'unauthenticated';
  form: UseFormReturn<LoginRequest>;
  signIn: (input: LoginRequest) => Promise<void>;
}

export function useLoginViewModel(): LoginViewModel {
  const { status, login } = useAuth();
  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginRequestSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  async function signIn(input: LoginRequest): Promise<void> {
    await login(input.email, input.password);
  }

  return { status, form, signIn };
}
