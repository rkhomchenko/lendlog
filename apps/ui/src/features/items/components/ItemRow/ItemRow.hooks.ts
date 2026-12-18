import { useCallback, useState } from "react";

import { useTranslation } from "react-i18next";

import { useCheckInItem, useDeleteItem } from "../../Items.mutations";
import type {
  IItemRowMode,
  IItemRowProps,
  IItemRowView
} from "./ItemRow.types";

export function useItemRow({ accountId, item }: IItemRowProps): IItemRowView {
  const { i18n } = useTranslation();
  const checkIn = useCheckInItem(accountId);
  const remove = useDeleteItem(accountId);
  const [mode, setMode] = useState<IItemRowMode>("view");

  const onEdit = useCallback(() => {
    setMode("edit");
  }, []);
  const onStartCheckOut = useCallback(() => {
    setMode("checkOut");
  }, []);
  const onAskDelete = useCallback(() => {
    setMode("delete");
  }, []);
  const onClose = useCallback(() => {
    setMode("view");
  }, []);
  const onCheckIn = useCallback(() => {
    checkIn.mutate(item.id);
  }, [checkIn, item.id]);
  const onDelete = useCallback(() => {
    remove.mutate(item.id);
  }, [remove, item.id]);

  /* A date without a time: format it in UTC so no zone moves it a day. */
  const loan =
    item.borrowerName === null || item.dueDate === null
      ? null
      : {
          borrowerName: item.borrowerName,
          dueDate: new Intl.DateTimeFormat(i18n.language, {
            dateStyle: "medium",
            timeZone: "UTC"
          }).format(new Date(`${item.dueDate}T00:00:00Z`))
        };

  return {
    mode,
    loan,
    isBusy: checkIn.isPending || remove.isPending,
    hasFailed: checkIn.isError || remove.isError,
    onEdit,
    onStartCheckOut,
    onAskDelete,
    onClose,
    onCheckIn,
    onDelete
  };
}
