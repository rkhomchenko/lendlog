import { z } from "zod";

import { ITEM_LIMITS } from "./Items.constants";

/* Messages are translation keys; the forms translate them. */
const required = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "features.items.errors.required")
    .max(max, "features.items.errors.tooLong");

export const itemSchema = z.object({
  name: required(ITEM_LIMITS.name),
  category: required(ITEM_LIMITS.category),
  note: z.string().max(ITEM_LIMITS.note, "features.items.errors.tooLong")
});

export const checkOutSchema = z.object({
  borrowerName: required(ITEM_LIMITS.borrowerName),
  dueDate: z.iso.date("features.items.errors.date")
});
