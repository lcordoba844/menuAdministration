import { ClipboardList, Pencil, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router';

import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import { formatMenuDate } from '@/features/menus/menu.dates';
import type { Menu } from '@/features/menus/menu.schemas';

interface MenuListProps {
  menus: Menu[];
  userId: string | undefined;
  dietaryRestrictions: DietaryRestriction[];
  disabled: boolean;
  onDelete: (menu: Menu) => void;
}

export function MenuList({
  menus,
  userId,
  dietaryRestrictions,
  disabled,
  onDelete,
}: MenuListProps): ReactElement {
  if (menus.length === 0)
    return (
      <div className="rounded-box border border-dashed border-base-300 p-10 text-center">
        <h2 className="text-lg font-semibold">No menus yet</h2>
        <p className="mt-2 text-base-content/60">
          Create a menu to add meal options.
        </p>
      </div>
    );

  return (
    <div className="space-y-5">
      {menus.map((menu) => (
        <article
          key={menu.id}
          className="card border border-base-300 bg-base-100 shadow-sm"
        >
          <div className="card-body gap-4">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{menu.title}</h2>
                <p className="mt-1 text-sm text-base-content/60">
                  Delivery: {formatMenuDate(menu.date)}
                </p>
                <p className="mt-1 text-sm text-base-content/60">
                  Order deadline: {new Date(menu.deadlineAt).toLocaleString()}
                </p>
              </div>
              {menu.createdByUserId === userId && (
                <div className="flex gap-2">
                  {!disabled && (
                    <Link
                      to={`/menus/${menu.id}/edit`}
                      className="btn btn-ghost btn-sm"
                      aria-label={`Edit ${menu.title}`}
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Edit
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-error"
                    disabled={disabled}
                    onClick={() => onDelete(menu)}
                    aria-label={`Delete ${menu.title}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              )}
            </header>
            {menu.description && (
              <p className="whitespace-pre-wrap wrap-break-words">
                {menu.description}
              </p>
            )}
            <h3 className="font-semibold">Options</h3>
            {!disabled && (
              <Link
                to={`/menus/${menu.id}/orders`}
                className="btn btn-outline btn-sm self-start"
              >
                <ClipboardList size={16} aria-hidden="true" />
                Orders
              </Link>
            )}
            {menu.options.length === 0 ? (
              <p className="text-sm text-base-content/60">
                No options available.
              </p>
            ) : (
              <ul className="space-y-3">
                {menu.options.map((option, index) => (
                  <li key={option.id} className="rounded-box bg-base-200 p-4">
                    <p className="font-medium">
                      {index + 1}. {option.name}
                    </p>
                    {option.description && (
                      <p className="mt-1 whitespace-pre-wrap wrap-break-words text-sm">
                        {option.description}
                      </p>
                    )}
                    {option.restrictionsId.length > 0 && (
                      <p className="mt-2 text-sm text-base-content/60">
                        Dietary restrictions:{' '}
                        {option.restrictionsId
                          .map(
                            (id) =>
                              dietaryRestrictions.find(
                                (restriction) => restriction.id === id,
                              )?.name ?? 'Unavailable restriction',
                          )
                          .join(', ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
