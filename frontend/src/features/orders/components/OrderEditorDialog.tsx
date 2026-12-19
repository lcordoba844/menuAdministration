import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { ModalDialog } from '@/components/ModalDialog';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type { Menu } from '@/features/menus/menu.schemas';
import { orderFormSchema } from '@/features/orders/order.schemas';
import type {
  Order,
  OrderFormValues,
  SaveOrderInput,
} from '@/features/orders/order.schemas';

interface OrderEditorDialogProps {
  isOpen: boolean;
  order?: Order;
  menu: Menu;
  dietaryRestrictions: DietaryRestriction[];
  isSaving: boolean;
  onSave: (data: SaveOrderInput) => Promise<void>;
  onClose: () => void;
}

export function OrderEditorDialog({
  isOpen,
  order,
  menu,
  dietaryRestrictions,
  isSaving,
  onSave,
  onClose,
}: OrderEditorDialogProps): ReactElement {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: {
      menuOptionId: order?.menuOptionId ?? '',
      comment: order?.comment ?? '',
    },
  });
  const isBusy = isSaving || isSubmitting;

  async function save(data: OrderFormValues): Promise<void> {
    if (isSaving) return;
    if (
      data.menuOptionId &&
      !menu.options.some(
        (option) => option.id === data.menuOptionId && option.enabled,
      )
    ) {
      setError('menuOptionId', {
        type: 'validate',
        message: 'This option is no longer available. Choose another option.',
      });
      return;
    }
    await onSave({
      menuOptionId: data.menuOptionId || null,
      comment: data.comment,
    });
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      title={order ? 'Edit my order' : 'Place my order'}
      isBusy={isBusy}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        aria-busy={isBusy}
        className="space-y-5"
      >
        <fieldset
          disabled={isBusy}
          className="space-y-3"
          aria-describedby={
            errors.menuOptionId ? 'order-choice-error' : undefined
          }
        >
          <legend className="mb-3 font-semibold">Meal choice</legend>
          {menu.options
            .filter((option) => option.enabled)
            .map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-start gap-3 rounded-box border border-base-300 p-3"
              >
                <input
                  type="radio"
                  value={option.id}
                  className="radio radio-sm mt-1"
                  {...register('menuOptionId')}
                />
                <span className="min-w-0">
                  <span className="block font-medium">{option.name}</span>
                  {option.description && (
                    <span className="mt-1 block whitespace-pre-wrap wrap-break-words text-sm text-base-content/60">
                      {option.description}
                    </span>
                  )}
                  {option.restrictionsId.length > 0 && (
                    <span className="mt-2 block text-sm text-base-content/60">
                      Dietary restrictions:{' '}
                      {option.restrictionsId
                        .map(
                          (id) =>
                            dietaryRestrictions.find(
                              (restriction) => restriction.id === id,
                            )?.name ?? 'Unavailable restriction',
                        )
                        .join(', ')}
                    </span>
                  )}
                </span>
              </label>
            ))}
          <label className="flex cursor-pointer items-center gap-3 rounded-box border border-base-300 p-3">
            <input
              type="radio"
              value=""
              className="radio radio-sm"
              {...register('menuOptionId')}
            />
            <span>No meal</span>
          </label>
          {errors.menuOptionId && (
            <p
              id="order-choice-error"
              role="alert"
              className="text-sm text-error"
            >
              {errors.menuOptionId.message}
            </p>
          )}
        </fieldset>
        <fieldset disabled={isBusy} className="flex flex-col gap-1">
          <label htmlFor="order-comment" className="text-sm font-medium">
            Comment (optional)
          </label>
          <textarea
            id="order-comment"
            rows={3}
            className={`textarea w-full ${errors.comment ? 'textarea-error' : ''}`}
            {...register('comment')}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={
              errors.comment ? 'order-comment-error' : undefined
            }
          />
          {errors.comment && (
            <p
              id="order-comment-error"
              role="alert"
              className="text-sm text-error"
            >
              {errors.comment.message}
            </p>
          )}
        </fieldset>
        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={isBusy}>
            {isBusy ? (
              <span
                className="loading loading-spinner loading-sm"
                aria-hidden="true"
              />
            ) : (
              <Check size={18} aria-hidden="true" />
            )}
            {isBusy ? 'Saving…' : order ? 'Save changes' : 'Place order'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
