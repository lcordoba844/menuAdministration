import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import type { Department } from '@/features/departments/department.schemas';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { saveDinerSchema } from '@/features/diners/diner.schemas';
import type { Diner, SaveDinerInput } from '@/features/diners/diner.schemas';
import type { Office } from '@/features/offices/office.schemas';

interface DinerEditorDialogProps {
  isOpen: boolean;
  diner?: Diner;
  offices: Office[];
  departments: Department[];
  dietaryRestrictions: DietaryRestriction[];
  isSaving: boolean;
  onSave: (data: SaveDinerInput) => Promise<void>;
  onClose: () => void;
}

export function DinerEditorDialog({
  isOpen,
  diner,
  offices,
  departments,
  dietaryRestrictions,
  isSaving,
  onSave,
  onClose,
}: DinerEditorDialogProps): ReactElement {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SaveDinerInput>({
    resolver: zodResolver(saveDinerSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      name: diner?.name ?? '',
      officeId: diner?.officeId ?? '',
      departmentId: diner?.departmentId ?? '',
      dietaryRestrictionIds: diner?.dietaryRestrictionIds ?? [],
    },
  });
  const isBusy = isSaving || isSubmitting;
  const missingRestrictions = (diner?.dietaryRestrictionIds ?? []).filter(
    (id) => !dietaryRestrictions.some((restriction) => restriction.id === id),
  );
  const restrictionChoices = [
    ...dietaryRestrictions.map(({ id, name }) => ({ id, name })),
    ...missingRestrictions.map((id) => ({
      id,
      name: 'Unavailable dietary restriction',
    })),
  ];

  async function save(data: SaveDinerInput): Promise<void> {
    if (isSaving) return;
    await onSave(data);
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      title={diner ? 'Edit diner profile' : 'Create diner profile'}
      isBusy={isBusy}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        aria-busy={isBusy}
      >
        <p className="mb-4 text-sm text-base-content/60">
          Name, office, and department are required.
        </p>
        <fieldset disabled={isBusy} className="grid gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="diner-name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="diner-name"
              type="text"
              autoComplete="name"
              autoFocus
              className={`input w-full ${errors.name ? 'input-error' : ''}`}
              {...register('name')}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'diner-name-error' : undefined}
            />
            {errors.name && (
              <p
                id="diner-name-error"
                className="text-sm text-error"
                role="alert"
              >
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="diner-office" className="text-sm font-medium">
              Office
            </label>
            <select
              id="diner-office"
              className={`select w-full ${errors.officeId ? 'select-error' : ''}`}
              {...register('officeId')}
              aria-invalid={Boolean(errors.officeId)}
              aria-describedby={
                errors.officeId ? 'diner-office-error' : undefined
              }
            >
              <option value="" disabled>
                Select an office
              </option>
              {diner &&
                !offices.some((office) => office.id === diner.officeId) && (
                  <option value={diner.officeId} disabled>
                    Unavailable office — select another
                  </option>
                )}
              {offices.map((office) => (
                <option key={office.id} value={office.id}>
                  {office.name}
                </option>
              ))}
            </select>
            {errors.officeId && (
              <p
                id="diner-office-error"
                className="text-sm text-error"
                role="alert"
              >
                {errors.officeId.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="diner-department" className="text-sm font-medium">
              Department
            </label>
            <select
              id="diner-department"
              className={`select w-full ${errors.departmentId ? 'select-error' : ''}`}
              {...register('departmentId')}
              aria-invalid={Boolean(errors.departmentId)}
              aria-describedby={
                errors.departmentId ? 'diner-department-error' : undefined
              }
            >
              <option value="" disabled>
                Select a department
              </option>
              {diner &&
                !departments.some(
                  (department) => department.id === diner.departmentId,
                ) && (
                  <option value={diner.departmentId} disabled>
                    Unavailable department — select another
                  </option>
                )}
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            {errors.departmentId && (
              <p
                id="diner-department-error"
                className="text-sm text-error"
                role="alert"
              >
                {errors.departmentId.message}
              </p>
            )}
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">
              Dietary restrictions (optional)
            </legend>
            {restrictionChoices.length === 0 && (
              <p className="text-sm text-base-content/60">
                No dietary restrictions available.
              </p>
            )}
            {restrictionChoices.map((restriction) => (
              <label
                key={restriction.id}
                className="flex items-center gap-3 text-sm"
              >
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  value={restriction.id}
                  {...register('dietaryRestrictionIds')}
                />
                {restriction.name}
              </label>
            ))}
            {errors.dietaryRestrictionIds && (
              <p className="text-sm text-error" role="alert">
                {errors.dietaryRestrictionIds.message}
              </p>
            )}
          </fieldset>
        </fieldset>
        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={
              isBusy || offices.length === 0 || departments.length === 0
            }
          >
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
