import type { z } from "zod";

import type { paths } from "@/lib/api/schema";

import type { checkOutSchema, itemSchema } from "./Items.schemas";

export type IItemsPage =
  paths["/api/v1/items/"]["get"]["responses"][200]["content"]["application/json"];

export type IItem = IItemsPage["data"][number];

export type IItemValues = z.infer<typeof itemSchema>;

export type ILoanValues = z.infer<typeof checkOutSchema>;
