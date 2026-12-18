import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useCheckOutItem } from "../../Items.mutations";
import { checkOutSchema } from "../../Items.schemas";
import type { ILoanValues } from "../../Items.types";
import type {
  ICheckOutFormProps,
  ICheckOutFormView
} from "./CheckOutForm.types";

export function useCheckOutForm({
  accountId,
  itemId,
  onDone
}: ICheckOutFormProps): ICheckOutFormView {
  const checkOut = useCheckOutItem(accountId);
  const { register, handleSubmit, formState } = useForm<ILoanValues>({
    resolver: zodResolver(checkOutSchema),
    defaultValues: { borrowerName: "", dueDate: "" }
  });

  const submit = useCallback(
    (loan: ILoanValues) => {
      checkOut.mutate({ id: itemId, loan }, { onSuccess: onDone });
    },
    [checkOut, itemId, onDone]
  );
  const onSubmit = useCallback(
    (event: Parameters<ICheckOutFormView["onSubmit"]>[0]) => {
      void handleSubmit(submit)(event);
    },
    [handleSubmit, submit]
  );

  return {
    register,
    errors: formState.errors,
    onSubmit,
    isSaving: checkOut.isPending,
    hasFailed: checkOut.isError
  };
}
