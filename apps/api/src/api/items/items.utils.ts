import { and, eq } from "drizzle-orm";
import { items } from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { sanitizeText } from "../../lib/text";
import type { IItemInput } from "./items.types";

/*
 * The route's `date` format checks the shape only: 2030-02-30 passes it and
 * the database then refuses it with a 500.
 */
export const isCalendarDate = (value: string): boolean => {
  const parsed = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
  );
};

export const requiredText = (value: string, field: string): string => {
  const clean = sanitizeText(value);

  if (clean === "") {
    throw ApiErrors.validation(`${field} must not be blank`, field);
  }

  return clean;
};

export const cleanItem = (input: IItemInput) => {
  const note = sanitizeText(input.note ?? "");

  return {
    name: requiredText(input.name, "name"),
    category: requiredText(input.category, "category"),
    note: note === "" ? null : note,
  };
};

export const ownedItem = (accountId: string, id: string) =>
  and(eq(items.accountId, accountId), eq(items.id, id));
