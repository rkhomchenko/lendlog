import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useSaveItem } from "../../Items.mutations";
import { itemSchema } from "../../Items.schemas";
import type { IItemValues } from "../../Items.types";
import type { IItemFormProps, IItemFormView } from "./ItemForm.types";

export function useItemForm({
  accountId,
  item,
  onDone
}: IItemFormProps): IItemFormView {
  const save = useSaveItem(accountId);
  const { register, handleSubmit, reset, formState } = useForm<IItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: item?.name ?? "",
      category: item?.category ?? "",
      note: item?.note ?? ""
    }
  });

  const submit = useCallback(
    (values: IItemValues) => {
      save.mutate(
        { values, ...(item === undefined ? {} : { id: item.id }) },
        {
          onSuccess: () => {
            reset(item === undefined ? undefined : values);
            onDone?.();
          }
        }
      );
    },
    [item, onDone, reset, save]
  );
  const onSubmit = useCallback(
    (event: Parameters<IItemFormView["onSubmit"]>[0]) => {
      void handleSubmit(submit)(event);
    },
    [handleSubmit, submit]
  );

  return {
    register,
    errors: formState.errors,
    onSubmit,
    isSaving: save.isPending,
    hasFailed: save.isError
  };
}
