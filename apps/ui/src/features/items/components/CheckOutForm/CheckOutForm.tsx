import { type FC, useId } from "react";

import { useNamespace } from "@/lib/i18n/useNamespace";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { ITEM_LIMITS } from "../../Items.constants";
import { useCheckOutForm } from "./CheckOutForm.hooks";
import type { ICheckOutFormProps } from "./CheckOutForm.types";

const CheckOutForm: FC<ICheckOutFormProps> = (props) => {
  const { t } = useNamespace("items");
  const id = useId();
  const { register, errors, onSubmit, isSaving, hasFailed } =
    useCheckOutForm(props);

  return (
    <form noValidate onSubmit={onSubmit} className='flex flex-col gap-3'>
      <Label htmlFor={`${id}-borrower`}>{t("features.items.borrower")}</Label>
      <Input
        id={`${id}-borrower`}
        maxLength={ITEM_LIMITS.borrowerName}
        {...register("borrowerName")}
      />
      {errors.borrowerName?.message === undefined ? null : (
        <p role='alert' className='text-destructive text-sm'>
          {t(errors.borrowerName.message)}
        </p>
      )}
      <Label htmlFor={`${id}-due`}>{t("features.items.dueDate")}</Label>
      <Input id={`${id}-due`} type='date' {...register("dueDate")} />
      {errors.dueDate?.message === undefined ? null : (
        <p role='alert' className='text-destructive text-sm'>
          {t(errors.dueDate.message)}
        </p>
      )}
      {hasFailed ? (
        <p role='alert' className='text-destructive text-sm'>
          {t("features.items.errors.save")}
        </p>
      ) : null}
      <div className='flex gap-2'>
        <Button type='submit' disabled={isSaving}>
          {t("features.items.confirmCheckOut")}
        </Button>
        <Button type='button' variant='outline' onClick={props.onDone}>
          {t("features.items.cancel")}
        </Button>
      </div>
    </form>
  );
};

CheckOutForm.displayName = "CheckOutForm";

export default CheckOutForm;
export { CheckOutForm };
