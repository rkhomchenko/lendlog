import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  index,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { accounts } from "./app.schema";
import { app } from "./pg-schemas";

/* A borrowable thing. It is lent while it names a borrower and a due date. */
// @account-scoped accountId
export const items = app.table(
  "items",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    accountId: uuid("account_id").notNull(),
    name: varchar({ length: 100 }).notNull(),
    category: varchar({ length: 50 }).notNull(),
    note: varchar({ length: 500 }),
    borrowerName: varchar("borrower_name", { length: 100 }),
    dueDate: date("due_date", { mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_items_account_id_created_at").on(
      table.accountId,
      table.createdAt
    ),
    check(
      "items_loan_complete",
      sql`(${table.borrowerName} IS NULL) = (${table.dueDate} IS NULL)`
    ),
    foreignKey({
      columns: [table.accountId],
      foreignColumns: [accounts.id],
      name: "items_account_id_fkey",
    }).onDelete("cascade"),
  ]
);
