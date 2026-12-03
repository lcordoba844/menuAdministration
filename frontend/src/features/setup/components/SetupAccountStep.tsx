import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';

import type { SetupFormValues } from '@/features/setup/setup.schemas';
import type { SetupRules } from '@/features/setup/setup.validation';

interface SetupAccountStepProps {
  rules: Pick<SetupRules, 'email' | 'password' | 'confirmation'>;
}

export function SetupAccountStep({
  rules,
}: SetupAccountStepProps): ReactElement {
  const {
    register,
    formState: { errors },
  } = useFormContext<SetupFormValues>();
  return (
    <>
      <h2 className="text-xl font-semibold">Create your account</h2>
      <div className="flex flex-col gap-1">
        <label htmlFor="setup-email" className="font-medium">
          Email
        </label>
        <input
          id="setup-email"
          type="email"
          autoComplete="username"
          className={`input w-full ${errors.email ? 'input-error' : ''}`}
          {...register('email', rules.email)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'setup-email-error' : undefined}
        />
        {errors.email && (
          <p
            id="setup-email-error"
            className="validator-hint visible mt-0 text-error"
            role="alert"
          >
            {errors.email.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="setup-password" className="font-medium">
          Password
        </label>
        <input
          id="setup-password"
          type="password"
          autoComplete="new-password"
          className={`input w-full ${errors.password ? 'input-error' : ''}`}
          {...register('password', rules.password)}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? 'setup-password-error' : undefined
          }
        />
        {errors.password && (
          <p
            id="setup-password-error"
            className="validator-hint visible mt-0 text-error"
            role="alert"
          >
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="setup-confirmation" className="font-medium">
          Confirm password
        </label>
        <input
          id="setup-confirmation"
          type="password"
          autoComplete="new-password"
          className={`input w-full ${errors.confirmation ? 'input-error' : ''}`}
          {...register('confirmation', rules.confirmation)}
          aria-invalid={Boolean(errors.confirmation)}
          aria-describedby={
            errors.confirmation ? 'setup-confirmation-error' : undefined
          }
        />
        {errors.confirmation && (
          <p
            id="setup-confirmation-error"
            className="validator-hint visible mt-0 text-error"
            role="alert"
          >
            {errors.confirmation.message}
          </p>
        )}
      </div>
    </>
  );
}
