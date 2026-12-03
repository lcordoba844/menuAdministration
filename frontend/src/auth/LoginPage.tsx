import type { ReactElement } from 'react';
import { Navigate } from 'react-router';

import type { LoginRequest } from '@/auth/auth.schemas';
import { useLoginViewModel } from '@/auth/useLoginViewModel';
import { useSnackbar } from '@/components/snackbar-context';

export function LoginPage(): ReactElement {
  const viewModel = useLoginViewModel();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = viewModel.form;
  const { showSnackbar } = useSnackbar();

  if (viewModel.status === 'authenticated') return <Navigate to="/" replace />;

  async function onSubmit(input: LoginRequest): Promise<void> {
    try {
      await viewModel.signIn(input);
    } catch (error) {
      showSnackbar(
        'error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      );
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 sm:py-24">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-6">
          <div>
            <h1 className="text-3xl font-bold">Sign in</h1>
          </div>
          <form
            noValidate
            onSubmit={(event) => {
              void handleSubmit(onSubmit)(event);
            }}
            className="flex flex-col gap-4"
            aria-busy={isSubmitting}
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                className={`input w-full ${errors.email ? 'input-error' : ''}`}
                {...register('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'login-email-error' : undefined
                }
                disabled={isSubmitting}
              />
              {errors.email && (
                <p
                  id="login-email-error"
                  className="validator-hint visible mt-0 text-error"
                  role="alert"
                >
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className={`input w-full ${errors.password ? 'input-error' : ''}`}
                {...register('password')}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'login-password-error' : undefined
                }
                disabled={isSubmitting}
              />
              {errors.password && (
                <p
                  id="login-password-error"
                  className="validator-hint visible mt-0 text-error"
                  role="alert"
                >
                  {errors.password.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-primary mt-2"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <span
                  className="loading loading-spinner loading-sm"
                  aria-hidden="true"
                />
              )}
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
