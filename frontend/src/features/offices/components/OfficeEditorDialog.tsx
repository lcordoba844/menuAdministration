import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import { saveOfficeSchema } from '@/features/offices/office.schemas';
import type {
  Office,
  SaveOfficeRequest,
} from '@/features/offices/office.schemas';

interface OfficeEditorDialogProps {
  isOpen: boolean;
  office?: Office;
  isSaving: boolean;
  onSave: (input: SaveOfficeRequest) => Promise<void>;
  onClose: () => void;
}

const fields = [
  {
    name: 'name',
    label: 'Office name',
  },
  {
    name: 'city',
    label: 'City',
  },
  {
    name: 'country',
    label: 'Country',
  },
  {
    name: 'address',
    label: 'Street address',
  },
] as const;

export function OfficeEditorDialog({
  isOpen,
  office,
  isSaving,
  onSave,
  onClose,
}: OfficeEditorDialogProps): ReactElement {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SaveOfficeRequest>({
    resolver: zodResolver(saveOfficeSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: office?.name ?? '',
      city: office?.city ?? '',
      country: office?.country ?? '',
      address: office?.address ?? '',
    },
  });
  const isBusy = isSaving || isSubmitting;

  async function save(input: SaveOfficeRequest): Promise<void> {
    if (isSaving) return;
    await onSave(input);
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      title={office ? 'Edit office' : 'Create office'}
      isBusy={isBusy}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        aria-busy={isBusy}
      >
        <p className="mb-4 text-sm text-base-content/60">
          All fields are required.
        </p>
        <fieldset disabled={isBusy} className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.name}
              className={`flex flex-col gap-1 ${field.name === 'address' ? 'sm:col-span-2' : ''}`}
            >
              <label
                htmlFor={`office-${field.name}`}
                className="text-sm font-medium"
              >
                {field.label}
              </label>
              <input
                id={`office-${field.name}`}
                type="text"
                className={`input w-full ${errors[field.name] ? 'input-error' : ''}`}
                autoFocus={field.name === 'name'}
                {...register(field.name)}
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={
                  errors[field.name] ? `office-${field.name}-error` : undefined
                }
              />
              {errors[field.name] && (
                <p
                  id={`office-${field.name}-error`}
                  className="validator-hint visible mt-0 text-error"
                  role="alert"
                >
                  {errors[field.name]?.message}
                </p>
              )}
            </div>
          ))}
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
