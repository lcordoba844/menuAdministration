import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import { saveDietaryRestrictionSchema } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type {
  DietaryRestriction,
  SaveDietaryRestrictionInput,
} from '@/features/dietary-restrictions/dietary-restriction.schemas';

interface DietaryRestrictionEditorDialogProps {
  isOpen: boolean;
  dietaryRestriction?: DietaryRestriction;
  isSaving: boolean;
  onSave: (data: SaveDietaryRestrictionInput) => Promise<void>;
  onClose: () => void;
}

export function DietaryRestrictionEditorDialog({
  isOpen,
  dietaryRestriction,
  isSaving,
  onSave,
  onClose,
}: DietaryRestrictionEditorDialogProps): ReactElement {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SaveDietaryRestrictionInput>({
    resolver: zodResolver(saveDietaryRestrictionSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: dietaryRestriction?.name ?? '',
      description: dietaryRestriction?.description ?? '',
    },
  });
  const isBusy = isSaving || isSubmitting;

  async function save(data: SaveDietaryRestrictionInput): Promise<void> {
    if (isSaving) return;
    await onSave(data);
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      title={
        dietaryRestriction
          ? 'Edit dietary restriction'
          : 'Create dietary restriction'
      }
      isBusy={isBusy}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        aria-busy={isBusy}
      >
        <p className="mb-4 text-sm text-base-content/60">
          Name is required. Description is optional.
        </p>
        <fieldset disabled={isBusy} className="grid gap-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="dietary-restriction-name"
              className="text-sm font-medium"
            >
              Dietary restriction name
            </label>
            <input
              id="dietary-restriction-name"
              type="text"
              className={`input w-full ${errors.name ? 'input-error' : ''}`}
              autoFocus
              {...register('name')}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? 'dietary-restriction-name-error' : undefined
              }
            />
            {errors.name && (
              <p
                id="dietary-restriction-name-error"
                className="validator-hint visible mt-0 text-error"
                role="alert"
              >
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="dietary-restriction-description"
              className="text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="dietary-restriction-description"
              className={`textarea w-full ${errors.description ? 'textarea-error' : ''}`}
              rows={3}
              {...register('description')}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? 'dietary-restriction-description-error'
                  : undefined
              }
            />
            {errors.description && (
              <p
                id="dietary-restriction-description-error"
                className="validator-hint visible mt-0 text-error"
                role="alert"
              >
                {errors.description.message}
              </p>
            )}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="submit" className="btn btn-primary" disabled={isBusy}>
            {isBusy ? (
              <span
                className="loading loading-spinner loading-sm"
                aria-hidden="true"
              />
            ) : (
              <Check size={18} aria-hidden="true" />
            )}
            {isBusy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
