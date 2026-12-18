import { type FC, useId } from "react";

import { useNamespace } from "@/lib/i18n/useNamespace";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { ITEM_LIMITS } from "../../Items.constants";
import { useItemForm } from "./ItemForm.hooks";
import type { IItemFormProps } from "./ItemForm.types";

const ItemForm: FC<IItemFormProps> = (props) => {
  const { t } = useNamespace("items");
  const id = useId();
  const { register, errors, onSubmit, isSaving, hasFailed } =
    useItemForm(props);
  const isEditing = props.item !== undefined;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label={t(
        isEditing ? "features.items.editTitle" : "features.items.addTitle"
      )}
      className='flex flex-col gap-3'
    >
      <Label htmlFor={`${id}-name`}>{t("features.items.name")}</Label>
      <Input
        id={`${id}-name`}
        maxLength={ITEM_LIMITS.name}
        {...register("name")}
      />
      {errors.name?.message === undefined ? null : (
        <p role='alert' className='text-destructive text-sm'>
          {t(errors.name.message)}
        </p>
      )}
      <Label htmlFor={`${id}-category`}>{t("features.items.category")}</Label>
      <Input
        id={`${id}-category`}
        maxLength={ITEM_LIMITS.category}
        {...register("category")}
      />
      {errors.category?.message === undefined ? null : (
        <p role='alert' className='text-destructive text-sm'>
          {t(errors.category.message)}
        </p>
      )}
      <Label htmlFor={`${id}-note`}>{t("features.items.note")}</Label>
      <Input
        id={`${id}-note`}
        maxLength={ITEM_LIMITS.note}
        {...register("note")}
      />
      {hasFailed ? (
        <p role='alert' className='text-destructive text-sm'>
          {t("features.items.errors.save")}
        </p>
      ) : null}
      <div className='flex gap-2'>
        <Button type='submit' disabled={isSaving}>
          {t(isEditing ? "features.items.save" : "features.items.add")}
        </Button>
        {props.onDone === undefined ? null : (
          <Button type='button' variant='outline' onClick={props.onDone}>
            {t("features.items.cancel")}
          </Button>
        )}
      </div>
    </form>
  );
};

ItemForm.displayName = "ItemForm";

export default ItemForm;
export { ItemForm };
