import type { RegisterOptions, UseFormReturn } from 'react-hook-form';

import type { SetupFormValues } from '@/features/setup/setup.schemas';

export type SetupRules = {
  [K in keyof SetupFormValues]: RegisterOptions<SetupFormValues, K>;
};

export function createSetupRules(
  form: Pick<UseFormReturn<SetupFormValues>, 'getFieldState' | 'trigger'>,
): SetupRules {
  return {
    language: {},
    email: {
      required: 'Enter your email address.',
      setValueAs: (value: string) => value.trim(),
      pattern: {
        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Enter a valid email address.',
      },
    },
    password: {
      required: 'Enter a password.',
      minLength: { value: 8, message: 'Use at least 8 characters.' },
      onChange: (): void => {
        const confirmation = form.getFieldState('confirmation');
        if (confirmation.isTouched || confirmation.invalid) {
          void form.trigger('confirmation');
        }
      },
    },
    confirmation: {
      required: 'Confirm your password.',
      validate: (value, values) =>
        value === values.password || 'Passwords must match.',
    },
  };
}
