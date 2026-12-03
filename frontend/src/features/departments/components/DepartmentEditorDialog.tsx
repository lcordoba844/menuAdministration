import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import { saveDepartmentSchema } from '@/features/departments/department.schemas';
import type {
  Department,
  SaveDepartmentRequest,
} from '@/features/departments/department.schemas';

interface DepartmentEditorDialogProps {
  isOpen: boolean;
  department?: Department;
  isSaving: boolean;
  onSave: (input: SaveDepartmentRequest) => Promise<void>;
  onClose: () => void;
}

export function DepartmentEditorDialog({
  isOpen,
  department,
  isSaving,
  onSave,
  onClose,
}: DepartmentEditorDialogProps): ReactElement {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SaveDepartmentRequest>({
    resolver: zodResolver(saveDepartmentSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: department?.name ?? '',
      description: department?.description ?? '',
    },
  });
  const isBusy = isSaving || isSubmitting;

  async function save(input: SaveDepartmentRequest): Promise<void> {
    if (isSaving) return;
    await onSave(input);
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      title={department ? 'Edit department' : 'Create department'}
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
            <label htmlFor="department-name" className="text-sm font-medium">
              Department name
            </label>
            <input
              id="department-name"
              type="text"
              className={`input w-full ${errors.name ? 'input-error' : ''}`}
              autoFocus
              {...register('name')}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? 'department-name-error' : undefined
              }
            />
            {errors.name && (
              <p
                id="department-name-error"
                className="validator-hint visible mt-0 text-error"
                role="alert"
              >
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="department-description"
              className="text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="department-description"
              className={`textarea w-full ${errors.description ? 'textarea-error' : ''}`}
              rows={3}
              {...register('description')}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'department-description-error' : undefined
              }
            />
            {errors.description && (
              <p
                id="department-description-error"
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
