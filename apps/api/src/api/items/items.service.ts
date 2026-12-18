import { subject } from "@casl/ability";
import { and, count, desc, eq, isNotNull, isNull, type SQL } from "drizzle-orm";
import { db } from "../../clients/postgres";
import { items } from "../../clients/postgres/schema";
import { buildAbility, requireAbility } from "../../lib/acl/ability";
import { resolveAccountFeatures } from "../../lib/acl/resolve-account-features";
import type { Action } from "../../lib/acl/acl.types";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import {
  PaginationUtils,
  type IPaginatedResponse,
  type IPaginationParams,
} from "../../lib/pagination";
import { now } from "../../lib/time/now";
import { resolveFreshMembership } from "../../middleware/require-active-membership";
import {
  cleanItem,
  isCalendarDate,
  ownedItem,
  requiredText,
} from "./items.utils";
import type { IItem, IItemInput, ILoanInput } from "./items.types";

export class ItemsService {
  private async authorize(
    userId: string,
    accountId: string,
    action: Action
  ): Promise<void> {
    const membership = await resolveFreshMembership(userId, accountId);
    const features = await resolveAccountFeatures(accountId);

    requireAbility(
      buildAbility({ userId, accountId, role: membership.role }, features),
      action,
      subject("Item", { accountId })
    );
  }

  async list(
    userId: string,
    accountId: string,
    params: IPaginationParams
  ): Promise<IPaginatedResponse<IItem>> {
    await this.authorize(userId, accountId, "read");
    const { page, limit, offset } = PaginationUtils.parseParams(params);

    const [rows, totals] = await Promise.all([
      db
        .select()
        .from(items)
        .where(eq(items.accountId, accountId))
        .orderBy(desc(items.createdAt), desc(items.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(items)
        .where(eq(items.accountId, accountId)),
    ]);

    return PaginationUtils.createResponse(
      rows,
      PaginationUtils.createMeta(page, limit, totals[0]?.total ?? 0)
    );
  }

  async get(userId: string, accountId: string, id: string): Promise<IItem> {
    await this.authorize(userId, accountId, "read");

    return this.find(accountId, id);
  }

  async create(
    userId: string,
    accountId: string,
    input: IItemInput
  ): Promise<IItem> {
    await this.authorize(userId, accountId, "create");
    const [row] = await db
      .insert(items)
      .values({ accountId, ...cleanItem(input) })
      .returning();

    if (!row) {
      throw ApiErrors.internal("Unable to create Item");
    }

    void auditLogService.record({
      userId,
      targetAccountId: accountId,
      action: AUDIT_ACTIONS.ITEM_CREATED,
      metadata: { resourceId: row.id, accountId },
    });

    return row;
  }

  async update(
    userId: string,
    accountId: string,
    id: string,
    input: IItemInput
  ): Promise<IItem> {
    await this.authorize(userId, accountId, "update");
    const [row] = await db
      .update(items)
      .set({ ...cleanItem(input), updatedAt: now() })
      .where(ownedItem(accountId, id))
      .returning();

    if (!row) {
      throw ApiErrors.notFound("Item");
    }

    void auditLogService.record({
      userId,
      targetAccountId: accountId,
      action: AUDIT_ACTIONS.ITEM_UPDATED,
      metadata: { resourceId: row.id, accountId },
    });

    return row;
  }

  async remove(userId: string, accountId: string, id: string): Promise<void> {
    await this.authorize(userId, accountId, "delete");
    const [row] = await db
      .delete(items)
      .where(ownedItem(accountId, id))
      .returning({ id: items.id });

    if (!row) {
      throw ApiErrors.notFound("Item");
    }

    void auditLogService.record({
      userId,
      targetAccountId: accountId,
      action: AUDIT_ACTIONS.ITEM_DELETED,
      metadata: { resourceId: row.id, accountId },
    });
  }

  async checkOut(
    userId: string,
    accountId: string,
    id: string,
    loan: ILoanInput
  ): Promise<IItem> {
    await this.authorize(userId, accountId, "update");

    if (!isCalendarDate(loan.dueDate)) {
      throw ApiErrors.validation("dueDate is not a real date", "dueDate");
    }

    const row = await this.moveLoan(
      accountId,
      id,
      isNull(items.borrowerName),
      {
        borrowerName: requiredText(loan.borrowerName, "borrowerName"),
        dueDate: loan.dueDate,
      },
      "Item is already lent"
    );

    void auditLogService.record({
      userId,
      targetAccountId: accountId,
      action: AUDIT_ACTIONS.ITEM_CHECKED_OUT,
      metadata: { resourceId: row.id, accountId },
    });

    return row;
  }

  async checkIn(userId: string, accountId: string, id: string): Promise<IItem> {
    await this.authorize(userId, accountId, "update");
    const row = await this.moveLoan(
      accountId,
      id,
      isNotNull(items.borrowerName),
      { borrowerName: null, dueDate: null },
      "Item is not lent"
    );

    void auditLogService.record({
      userId,
      targetAccountId: accountId,
      action: AUDIT_ACTIONS.ITEM_CHECKED_IN,
      metadata: { resourceId: row.id, accountId },
    });

    return row;
  }

  private async find(accountId: string, id: string): Promise<IItem> {
    const [row] = await db.select().from(items).where(ownedItem(accountId, id));

    if (!row) {
      throw ApiErrors.notFound("Item");
    }

    return row;
  }

  /* One conditional update, so two people cannot lend the same item. */
  private async moveLoan(
    accountId: string,
    id: string,
    from: SQL,
    loan: Pick<IItem, "borrowerName" | "dueDate">,
    conflict: string
  ): Promise<IItem> {
    const [row] = await db
      .update(items)
      .set({ ...loan, updatedAt: now() })
      .where(and(eq(items.accountId, accountId), eq(items.id, id), from))
      .returning();

    if (!row) {
      await this.find(accountId, id);

      throw ApiErrors.conflict(conflict);
    }

    return row;
  }
}

export const itemsService = new ItemsService();
