import type { SubmitEventHandler } from "react";

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { IItem, IItemValues } from "../../Items.types";

export interface IItemFormProps {
  readonly accountId: string;
  /* Edit this item; leave out to add a new one. */
  readonly item?: IItem;
  readonly onDone?: () => void;
}

export interface IItemFormView {
  readonly register: UseFormRegister<IItemValues>;
  readonly errors: FieldErrors<IItemValues>;
  readonly onSubmit: SubmitEventHandler<HTMLFormElement>;
  readonly isSaving: boolean;
  readonly hasFailed: boolean;
}
