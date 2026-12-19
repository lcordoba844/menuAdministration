import { Salad, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';

import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';

interface DietaryRestrictionListProps {
  dietaryRestrictions: DietaryRestriction[];
  disabled: boolean;
  onCreate: () => void;
  onEdit: (dietaryRestriction: DietaryRestriction) => void;
  onDelete: (dietaryRestriction: DietaryRestriction) => void;
}

export function DietaryRestrictionList({
  dietaryRestrictions,
  disabled,
  onCreate,
  onEdit,
  onDelete,
}: DietaryRestrictionListProps): ReactElement {
  if (dietaryRestrictions.length === 0) {
    return (
      <div className="rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
        <Salad
          size={32}
          className="mx-auto text-base-content/40"
          aria-hidden="true"
        />
        <h2 className="mt-4 text-lg font-semibold">
          No dietary restrictions yet
        </h2>
        <p className="mt-2 text-sm text-base-content/60">
          Add your first dietary restriction.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-5"
          onClick={onCreate}
          disabled={disabled}
        >
          <Plus size={18} aria-hidden="true" />
          Create dietary restriction
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100 shadow-sm">
      <table className="table">
        <caption className="sr-only">
          Dietary restrictions and their descriptions
        </caption>
        <thead>
          <tr>
            <th scope="col">Dietary restriction</th>
            <th scope="col" className="text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {dietaryRestrictions.map((dietaryRestriction) => (
            <tr key={dietaryRestriction.id}>
              <td className="py-5">
                <p className="font-semibold">{dietaryRestriction.name}</p>
                <p className="mt-1 wrap-break-words text-sm text-base-content/60">
                  {dietaryRestriction.description}
                </p>
              </td>
              <td>
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    aria-label={`Edit ${dietaryRestriction.name}`}
                    onClick={() => onEdit(dietaryRestriction)}
                    disabled={disabled}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-error"
                    aria-label={`Delete ${dietaryRestriction.name}`}
                    onClick={() => onDelete(dietaryRestriction)}
                    disabled={disabled}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
