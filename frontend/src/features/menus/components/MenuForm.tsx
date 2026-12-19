import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { MenuOptionFields } from '@/features/menus/components/MenuOptionFields';
import { toLocalDateTime } from '@/features/menus/menu.dates';
import { saveMenuSchema } from '@/features/menus/menu.schemas';
import type { Menu, SaveMenuInput } from '@/features/menus/menu.schemas';

interface MenuFormProps {
  menu?: Menu;
  dietaryRestrictions: DietaryRestriction[];
  isSaving: boolean;
  onSave: (data: SaveMenuInput) => Promise<void>;
  onCancel: () => void;
}

const fields = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'date', label: 'Delivery date', type: 'date' },
  { name: 'deadlineAt', label: 'Order deadline', type: 'datetime-local' },
] as const;

export function MenuForm({
  menu,
  dietaryRestrictions,
  isSaving,
  onSave,
  onCancel,
}: MenuFormProps): ReactElement {
  const form = useForm<SaveMenuInput>({
    resolver: zodResolver(saveMenuSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      title: menu?.title ?? '',
      description: menu?.description ?? '',
      date: menu?.date ?? '',
      deadlineAt: menu ? toLocalDateTime(menu.deadlineAt) : '',
      options: menu
        ? menu.options.map(({ id, name, description, restrictionsId }) => ({
            id,
            name,
            description,
            restrictionsId,
          }))
        : [{ name: '', description: '', restrictionsId: [] }],
    },
  });
  const {
    fields: options,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: 'options',
    keyName: 'formKey',
  });
  const [pendingData, setPendingData] = useState<SaveMenuInput | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  const isBusy = isSaving || isSubmitting;

  async function save(data: SaveMenuInput): Promise<void> {
    if (isSaving) return;
    const normalized = {
      ...data,
      deadlineAt: new Date(data.deadlineAt).toISOString(),
    };
    if (
      menu?.options.some(
        (option) => !data.options.some((item) => item.id === option.id),
      )
    ) {
      setPendingData(normalized);
      return;
    }
    await onSave(normalized);
  }

  async function confirmRemoval(): Promise<void> {
    if (!pendingData || isSaving) return;
    await onSave(pendingData);
    setPendingData(null);
  }

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        aria-busy={isBusy}
        className="space-y-6"
      >
        <fieldset disabled={isBusy} className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.name}
              className={`flex flex-col gap-1 ${field.name === 'title' ? 'sm:col-span-2' : ''}`}
            >
              <label
                htmlFor={`menu-${field.name}`}
                className="text-sm font-medium"
              >
                {field.label}
              </label>
              <input
                id={`menu-${field.name}`}
                type={field.type}
                step={field.name === 'deadlineAt' ? 1 : undefined}
                className={`input w-full ${errors[field.name] ? 'input-error' : ''}`}
                autoFocus={field.name === 'title'}
                {...register(field.name)}
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={
                  errors[field.name] ? `menu-${field.name}-error` : undefined
                }
              />
              {errors[field.name] && (
                <p
                  id={`menu-${field.name}-error`}
                  role="alert"
                  className="text-sm text-error"
                >
                  {errors[field.name]?.message}
                </p>
              )}
            </div>
          ))}
          <p className="text-sm text-base-content/60 sm:col-span-2">
            The deadline uses your local time zone.
          </p>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="menu-description" className="text-sm font-medium">
              Description (optional)
            </label>
            <textarea
              id="menu-description"
              rows={3}
              className={`textarea w-full ${errors.description ? 'textarea-error' : ''}`}
              {...register('description')}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'menu-description-error' : undefined
              }
            />
            {errors.description && (
              <p
                id="menu-description-error"
                role="alert"
                className="text-sm text-error"
              >
                {errors.description.message}
              </p>
            )}
          </div>
        </fieldset>
        <fieldset disabled={isBusy} className="space-y-4">
          <legend className="mb-4 text-xl font-semibold">Menu options</legend>
          {options.map((option, index) => (
            <MenuOptionFields
              key={option.formKey}
              index={index}
              dietaryRestrictions={dietaryRestrictions}
              onRemove={() => remove(index)}
            />
          ))}
          {options.length === 0 && (
            <p className="text-sm text-base-content/60">No menu options.</p>
          )}
          <button
            type="button"
            className="btn btn-outline"
            onClick={() =>
              append({ name: '', description: '', restrictionsId: [] })
            }
          >
            <Plus size={18} aria-hidden="true" />
            Add option
          </button>
        </fieldset>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={isBusy}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isBusy}>
            {isBusy ? (
              <span
                className="loading loading-spinner loading-sm"
                aria-hidden="true"
              />
            ) : (
              <Check size={18} aria-hidden="true" />
            )}
            {isBusy ? 'Saving…' : 'Save menu'}
          </button>
        </div>
      </form>
      <ModalDialog
        isOpen={pendingData !== null}
        title="Remove saved menu options?"
        isBusy={isSaving}
        onClose={() => setPendingData(null)}
      >
        <p>
          The removed options and all orders referencing them will be deleted
          when you save this menu.
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-error"
            disabled={isSaving}
            onClick={() => {
              void confirmRemoval();
            }}
          >
            {isSaving ? 'Saving…' : 'Confirm and save'}
          </button>
        </div>
      </ModalDialog>
    </FormProvider>
  );
}
