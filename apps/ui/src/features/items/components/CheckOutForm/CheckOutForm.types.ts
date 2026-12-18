import type { SubmitEventHandler } from "react";

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { ILoanValues } from "../../Items.types";

export interface ICheckOutFormProps {
  readonly accountId: string;
  readonly itemId: string;
  readonly onDone: () => void;
}

export interface ICheckOutFormView {
  readonly register: UseFormRegister<ILoanValues>;
  readonly errors: FieldErrors<ILoanValues>;
  readonly onSubmit: SubmitEventHandler<HTMLFormElement>;
  readonly isSaving: boolean;
  readonly hasFailed: boolean;
}
