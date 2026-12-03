import type { ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';

import type { SetupFormValues } from '@/features/setup/setup.schemas';

const languages = [{ value: 'en', label: 'English' }];

export function SetupLanguageStep(): ReactElement {
  const { register } = useFormContext<SetupFormValues>();
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor="setup-language" className="font-medium">
          Language
        </label>
        <select
          id="setup-language"
          className="select w-full"
          {...register('language')}
          aria-describedby="language-help"
        >
          {languages.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p id="language-help" className="text-base-content/70">
          Choose the language used throughout the platform.
        </p>
      </div>
    </>
  );
}
