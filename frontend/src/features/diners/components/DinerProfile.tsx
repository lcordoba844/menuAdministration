import type { ReactElement } from 'react';

import type { Department } from '@/features/departments/department.schemas';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type { Diner } from '@/features/diners/diner.schemas';
import type { Office } from '@/features/offices/office.schemas';

interface DinerProfileProps {
  diner: Diner;
  offices: Office[];
  departments: Department[];
  dietaryRestrictions: DietaryRestriction[];
}

export function DinerProfile({
  diner,
  offices,
  departments,
  dietaryRestrictions,
}: DinerProfileProps): ReactElement {
  return (
    <div className="card border border-base-300 bg-base-100 shadow-sm">
      <dl className="card-body grid gap-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-base-content/60">Name</dt>
          <dd className="mt-1 font-semibold">{diner.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-base-content/60">Office</dt>
          <dd className="mt-1">
            {offices.find((office) => office.id === diner.officeId)?.name ??
              'Unavailable office'}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-base-content/60">Department</dt>
          <dd className="mt-1">
            {departments.find(
              (department) => department.id === diner.departmentId,
            )?.name ?? 'Unavailable department'}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-base-content/60">Dietary restrictions</dt>
          <dd className="mt-1">
            {diner.dietaryRestrictionIds.length === 0
              ? 'None'
              : diner.dietaryRestrictionIds
                  .map(
                    (id) =>
                      dietaryRestrictions.find(
                        (restriction) => restriction.id === id,
                      )?.name ?? 'Unavailable dietary restriction',
                  )
                  .join(', ')}
          </dd>
        </div>
      </dl>
    </div>
  );
}
