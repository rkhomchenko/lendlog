import type { IItem } from "../../Items.types";

export interface IItemsPageView {
  readonly accountId: string | undefined;
  readonly items: readonly IItem[];
  readonly isLoading: boolean;
  readonly hasError: boolean;
  readonly isRetrying: boolean;
  readonly canWrite: boolean;
  readonly page: number;
  readonly totalPages: number;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onRetry: () => void;
}
