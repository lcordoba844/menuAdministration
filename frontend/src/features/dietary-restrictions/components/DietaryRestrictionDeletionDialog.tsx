import type { ReactElement } from 'react';

import { ModalDialog } from '@/components/ModalDialog';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';

interface DietaryRestrictionDeletionDialogProps {
  isOpen: boolean;
  dietaryRestriction?: DietaryRestriction;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DietaryRestrictionDeletionDialog({
  isOpen,
  dietaryRestriction,
  isDeleting,
  onConfirm,
  onClose,
}: DietaryRestrictionDeletionDialogProps): ReactElement {
  return (
    <ModalDialog
      isOpen={isOpen}
      title={
        dietaryRestriction
          ? `Delete ${dietaryRestriction.name}?`
          : 'Delete dietary restriction?'
      }
      isBusy={isDeleting}
      onClose={onClose}
    >
      <div>
        <p className="mt-3 text-base-content/70">
          This dietary restriction will no longer be available for new
          selections.
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-error"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && (
              <span
                className="loading loading-spinner loading-sm"
                aria-hidden="true"
              />
            )}
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
