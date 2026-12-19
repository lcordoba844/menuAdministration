import type { ReactElement } from 'react';

import { ModalDialog } from '@/components/ModalDialog';

interface OrderDeletionDialogProps {
  isOpen: boolean;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function OrderDeletionDialog({
  isOpen,
  isDeleting,
  onConfirm,
  onClose,
}: OrderDeletionDialogProps): ReactElement {
  return (
    <ModalDialog
      isOpen={isOpen}
      title="Cancel my order?"
      isBusy={isDeleting}
      onClose={onClose}
    >
      <p>
        Your order will be cancelled. You can place another order before the
        menu deadline.
      </p>
      <div className="modal-action">
        <button
          type="button"
          className="btn btn-error"
          disabled={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? 'Cancelling…' : 'Cancel order'}
        </button>
      </div>
    </ModalDialog>
  );
}
