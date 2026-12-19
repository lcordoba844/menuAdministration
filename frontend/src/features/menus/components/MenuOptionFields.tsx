import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type { SaveMenuInput } from '@/features/menus/menu.schemas';

interface MenuOptionFieldsProps {
  index: number;
  dietaryRestrictions: DietaryRestriction[];
  onRemove: () => void;
}

export function MenuOptionFields({
  index,
  dietaryRestrictions,
  onRemove,
}: MenuOptionFieldsProps): ReactElement {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<SaveMenuInput>();
  const selected = useWatch({
    control,
    name: `options.${index}.restrictionsId`,
  });
  const choices = [
    ...dietaryRestrictions.map(({ id, name }) => ({ id, name })),
    ...(selected ?? [])
      .filter(
        (id) =>
          !dietaryRestrictions.some((restriction) => restriction.id === id),
      )
      .map((id) => ({
        id,
        name: 'Unavailable restriction — remove before saving',
      })),
  ];
  const optionErrors = errors.options?.[index];

  return (
    <fieldset className="rounded-box border border-base-300 bg-base-100 p-5 space-y-4">
      <legend className="px-2 font-semibold">Option {index + 1}</legend>
      <div className="flex justify-end">
        <button
          type="button"
          className="btn btn-ghost btn-sm text-error"
          aria-label={`Remove option ${index + 1}`}
          onClick={onRemove}
        >
          <Trash2 size={16} aria-hidden="true" />
          Remove
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`option-${index}-name`} className="text-sm font-medium">
          Name
        </label>
        <input
          id={`option-${index}-name`}
          className={`input w-full ${optionErrors?.name ? 'input-error' : ''}`}
          {...register(`options.${index}.name`)}
          aria-invalid={Boolean(optionErrors?.name)}
          aria-describedby={
            optionErrors?.name ? `option-${index}-name-error` : undefined
          }
        />
        {optionErrors?.name && (
          <p
            id={`option-${index}-name-error`}
            role="alert"
            className="text-sm text-error"
          >
            {optionErrors.name.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`option-${index}-description`}
          className="text-sm font-medium"
        >
          Description (optional)
        </label>
        <textarea
          id={`option-${index}-description`}
          rows={2}
          className={`textarea w-full ${optionErrors?.description ? 'textarea-error' : ''}`}
          {...register(`options.${index}.description`)}
          aria-invalid={Boolean(optionErrors?.description)}
          aria-describedby={
            optionErrors?.description
              ? `option-${index}-description-error`
              : undefined
          }
        />
        {optionErrors?.description && (
          <p
            id={`option-${index}-description-error`}
            role="alert"
            className="text-sm text-error"
          >
            {optionErrors.description.message}
          </p>
        )}
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">
          Dietary restrictions (optional)
        </legend>
        {choices.length === 0 && (
          <p className="text-sm text-base-content/60">
            No dietary restrictions available.
          </p>
        )}
        {choices.map(({ id, name }) => (
          <label key={id} className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="checkbox checkbox-sm"
              value={id}
              {...register(`options.${index}.restrictionsId`)}
            />
            {name}
          </label>
        ))}
        {optionErrors?.restrictionsId && (
          <p role="alert" className="text-sm text-error">
            {optionErrors.restrictionsId.message}
          </p>
        )}
      </fieldset>
    </fieldset>
  );
}
