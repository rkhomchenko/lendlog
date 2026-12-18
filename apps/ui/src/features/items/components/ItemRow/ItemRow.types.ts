import type { IItem } from "../../Items.types";

export interface IItemRowProps {
  readonly accountId: string;
  readonly item: IItem;
  readonly canWrite: boolean;
}

export type IItemRowMode = "view" | "edit" | "checkOut" | "delete";

export interface IItemRowView {
  readonly mode: IItemRowMode;
  /* Null while the item is on the shelf. */
  readonly loan: {
    readonly borrowerName: string;
    readonly dueDate: string;
  } | null;
  readonly isBusy: boolean;
  readonly hasFailed: boolean;
  readonly onEdit: () => void;
  readonly onStartCheckOut: () => void;
  readonly onAskDelete: () => void;
  readonly onClose: () => void;
  readonly onCheckIn: () => void;
  readonly onDelete: () => void;
}
