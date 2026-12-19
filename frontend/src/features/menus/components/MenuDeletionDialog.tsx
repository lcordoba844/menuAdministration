import type { ReactElement } from 'react';

import { ModalDialog } from '@/components/ModalDialog';
import type { Menu } from '@/features/menus/menu.schemas';

interface MenuDeletionDialogProps {
  menu?: Menu;
  isOpen: boolean;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function MenuDeletionDialog({
  menu,
  isOpen,
  isDeleting,
  onConfirm,
  onClose,
}: MenuDeletionDialogProps): ReactElement {
  return (
    <ModalDialog
      isOpen={isOpen}
      title={menu ? `Delete ${menu.title}?` : 'Delete menu?'}
      isBusy={isDeleting}
      onClose={onClose}
    >
      <p>This menu, its options, and all associated orders will be deleted.</p>
      <div className="modal-action">
        <button
          type="button"
          className="btn btn-error"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </ModalDialog>
  );
}
