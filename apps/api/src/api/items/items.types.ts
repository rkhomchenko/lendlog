import type { InferSelectModel } from "drizzle-orm";
import type { items } from "../../clients/postgres/schema";

export type IItem = InferSelectModel<typeof items>;

export interface IItemInput {
  readonly name: string;
  readonly category: string;
  readonly note?: string | undefined;
}

export interface ILoanInput {
  readonly borrowerName: string;
  readonly dueDate: string;
}
