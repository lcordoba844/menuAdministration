import type { ReactElement } from 'react';

import { ModalDialog } from '@/components/ModalDialog';

interface DinerDeletionDialogProps {
  isOpen: boolean;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DinerDeletionDialog({
  isOpen,
  isDeleting,
  onConfirm,
  onClose,
}: DinerDeletionDialogProps): ReactElement {
  return (
    <ModalDialog
      isOpen={isOpen}
      title="Delete your diner profile?"
      isBusy={isDeleting}
      onClose={onClose}
    >
      <p className="text-base-content/70">
        Your diner profile will be deleted. You will not be able to restore it
        or create another profile for this account from the application.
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
    </ModalDialog>
  );
}
