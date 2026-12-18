import type { FC } from "react";

import { useNamespace } from "@/lib/i18n/useNamespace";

import { Button } from "@/components/ui/button";

import { CheckOutForm } from "../CheckOutForm";
import { ItemForm } from "../ItemForm";
import { useItemRow } from "./ItemRow.hooks";
import type { IItemRowProps } from "./ItemRow.types";

const ItemRow: FC<IItemRowProps> = (props) => {
  const { accountId, item, canWrite } = props;
  const { t } = useNamespace("items");
  const {
    mode,
    loan,
    isBusy,
    hasFailed,
    onEdit,
    onStartCheckOut,
    onAskDelete,
    onClose,
    onCheckIn,
    onDelete
  } = useItemRow(props);
  const status =
    loan === null
      ? t("features.items.available")
      : t("features.items.lent", {
          borrower: loan.borrowerName,
          date: loan.dueDate
        });

  return (
    <li
      data-testid='item-row'
      className='border-border-strong/40 bg-panel flex flex-col gap-3 rounded-2xl border p-4'
    >
      <div className='flex flex-col gap-1 break-words'>
        <h2 className='text-foreground text-base font-semibold'>{item.name}</h2>
        <p className='text-muted-foreground text-sm'>{item.category}</p>
        {item.note === null ? null : (
          <p className='text-muted-foreground text-sm'>{item.note}</p>
        )}
        <p className='text-foreground text-sm font-medium'>{status}</p>
      </div>
      {hasFailed ? (
        <p role='alert' className='text-destructive text-sm'>
          {t("features.items.errors.save")}
        </p>
      ) : null}
      {canWrite && mode === "view" ? (
        <div className='flex flex-wrap gap-2'>
          {loan === null ? (
            <Button type='button' size='sm' onClick={onStartCheckOut}>
              {t("features.items.checkOut")}
            </Button>
          ) : (
            <Button
              type='button'
              size='sm'
              onClick={onCheckIn}
              disabled={isBusy}
            >
              {t("features.items.checkIn")}
            </Button>
          )}
          <Button type='button' size='sm' variant='outline' onClick={onEdit}>
            {t("features.items.edit")}
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            onClick={onAskDelete}
          >
            {t("features.items.delete")}
          </Button>
        </div>
      ) : null}
      {canWrite && mode === "edit" ? (
        <ItemForm accountId={accountId} item={item} onDone={onClose} />
      ) : null}
      {canWrite && mode === "checkOut" && loan === null ? (
        <CheckOutForm accountId={accountId} itemId={item.id} onDone={onClose} />
      ) : null}
      {canWrite && mode === "delete" ? (
        <div className='flex flex-wrap items-center gap-2'>
          <p className='text-foreground text-sm'>
            {t("features.items.deleteQuestion", { name: item.name })}
          </p>
          <Button
            type='button'
            size='sm'
            variant='destructive'
            onClick={onDelete}
            disabled={isBusy}
          >
            {t("features.items.confirmDelete")}
          </Button>
          <Button type='button' size='sm' variant='outline' onClick={onClose}>
            {t("features.items.cancel")}
          </Button>
        </div>
      ) : null}
    </li>
  );
};

ItemRow.displayName = "ItemRow";

export default ItemRow;
export { ItemRow };
