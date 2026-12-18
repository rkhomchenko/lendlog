import { t } from "elysia";

import { MAX_LIMIT } from "../../lib/pagination";
import {
  ITEM_BORROWER_MAX_LENGTH,
  ITEM_CATEGORY_MAX_LENGTH,
  ITEM_NAME_MAX_LENGTH,
  ITEM_NOTE_MAX_LENGTH,
} from "./items.constants";

/* Ownership comes from the session; a client that names one is refused. */
const ownership = {
  accountId: t.Optional(t.Never()),
  userId: t.Optional(t.Never()),
};

export const ItemBody = t.Object(
  {
    name: t.String({ minLength: 1, maxLength: ITEM_NAME_MAX_LENGTH }),
    category: t.String({ minLength: 1, maxLength: ITEM_CATEGORY_MAX_LENGTH }),
    note: t.Optional(t.String({ maxLength: ITEM_NOTE_MAX_LENGTH })),
    ...ownership,
  },
  { additionalProperties: false }
);
export const CheckOutBody = t.Object(
  {
    borrowerName: t.String({
      minLength: 1,
      maxLength: ITEM_BORROWER_MAX_LENGTH,
    }),
    dueDate: t.String({ format: "date", maxLength: 10 }),
    ...ownership,
  },
  { additionalProperties: false }
);
export const IdParams = t.Object({ id: t.String({ format: "uuid" }) });
export const ItemsQuery = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1, maximum: 10_000 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: MAX_LIMIT })),
});
export const ItemResponse = t.Object({
  id: t.String(),
  accountId: t.String(),
  name: t.String(),
  category: t.String(),
  note: t.Union([t.String(), t.Null()]),
  borrowerName: t.Union([t.String(), t.Null()]),
  dueDate: t.Union([t.String(), t.Null()]),
  createdAt: t.String(),
  updatedAt: t.String(),
});
export const ItemsResponse = t.Object({
  data: t.Array(ItemResponse),
  meta: t.Object({
    page: t.Number(),
    limit: t.Number(),
    total: t.Number(),
    totalPages: t.Number(),
    hasNext: t.Boolean(),
    hasPrev: t.Boolean(),
  }),
});
