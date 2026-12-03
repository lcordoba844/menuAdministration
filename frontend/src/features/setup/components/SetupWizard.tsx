import { useState } from 'react';
import type { ReactElement, SubmitEvent } from 'react';
import { useFormContext } from 'react-hook-form';

import { SetupAccountStep } from '@/features/setup/components/SetupAccountStep';
import { SetupLanguageStep } from '@/features/setup/components/SetupLanguageStep';
import { SetupNextStepsStep } from '@/features/setup/components/SetupNextStepsStep';
import type {
  CompleteSetupRequest,
  SetupFormValues,
} from '@/features/setup/setup.schemas';
import type { SetupRules } from '@/features/setup/setup.validation';

const steps = ['Language', 'Account', 'Next steps'];

interface SetupWizardProps {
  rules: SetupRules;
  isSaving: boolean;
  onSave: (input: CompleteSetupRequest) => Promise<void>;
}

export function SetupWizard({
  rules,
  isSaving,
  onSave,
}: SetupWizardProps): ReactElement {
  const [step, setStep] = useState(0);
  const form = useFormContext<SetupFormValues>();
  const isBusy = isSaving || form.formState.isSubmitting;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (isBusy) return;
    if (step === 0) {
      setStep(step + 1);
      return;
    }
    void form.handleSubmit(async (values): Promise<void> => {
      if (step < steps.length - 1) {
        setStep(step + 1);
        return;
      }
      await onSave({
        language: values.language,
        email: values.email,
        password: values.password,
      });
    })(event);
  }

  return (
    <>
      <ol className="steps w-full" aria-label="Setup progress">
        {steps.map((label, index) => (
          <li
            key={label}
            className={`step ${index <= step ? 'step-primary' : ''}`}
            aria-current={index === step ? 'step' : undefined}
          >
            {label}
          </li>
        ))}
      </ol>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4"
        aria-busy={isBusy}
      >
        <fieldset disabled={isBusy} className="flex flex-col gap-4">
          {step === 0 && <SetupLanguageStep rules={rules.language} />}
          {step === 1 && <SetupAccountStep rules={rules} />}
          {step === 2 && <SetupNextStepsStep />}
        </fieldset>
        <div className="mt-2 flex justify-between gap-3">
          {step > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              disabled={isBusy}
              onClick={() => {
                setStep(step - 1);
              }}
            >
              Back
            </button>
          )}
          <button
            type="submit"
            className="btn btn-primary ml-auto"
            disabled={isBusy}
          >
            {isBusy && (
              <span
                className="loading loading-spinner loading-sm"
                aria-hidden="true"
              />
            )}
            {isBusy
              ? 'Completing setup…'
              : step === steps.length - 1
                ? 'Finish'
                : 'Next'}
          </button>
        </div>
      </form>
    </>
  );
}
