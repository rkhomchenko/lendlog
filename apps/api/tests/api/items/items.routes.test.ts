import { beforeEach, describe, expect, test } from "bun:test";

import { now } from "../../../src/lib/time/now";

import { createApp } from "../../../src/config/app/app";

import {
  accountMemberships,
  cleanDatabase,
  db,
  eq,
  requireDb,
} from "../../helpers/db";

import { seedVerifiedUser } from "../../helpers/auth";

const app = createApp();

const cookies = (response: Response): string =>
  response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

async function user(email: string) {
  const seeded = await seedVerifiedUser({ email });

  const response = await app.handle(
    new Request("http://localhost/api/v1/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password: seeded.password }),
    })
  );

  if (response.status !== 200) {
    throw new Error("SPEC-INFRA: login unavailable");
  }

  return { ...seeded, cookie: cookies(response) };
}

async function request(
  cookie: string,
  method: string,
  path: string,
  body?: object
) {
  const response = await app.handle(
    new Request(`http://localhost/api/v1/items${path}`, {
      method,
      headers: { cookie, "content-type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  );

  if (response.status === 429 || response.status >= 500) {
    throw new Error(`SPEC-INFRA: request returned ${response.status}`);
  }

  return response;
}

async function json(response: Response): Promise<unknown> {
  return response.json();
}

async function status(response: Promise<Response>): Promise<number> {
  const result = await response;

  return result.status;
}

async function payload(response: Promise<Response>): Promise<unknown> {
  return json(await response);
}

async function record(
  response: Response
): Promise<{ id: string; accountId: string; name: string }> {
  const value = await json(response);

  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("accountId" in value) ||
    typeof value.accountId !== "string" ||
    !("name" in value) ||
    typeof value.name !== "string"
  ) {
    throw new Error("SPEC-INFRA: invalid resource response");
  }

  return { id: value.id, accountId: value.accountId, name: value.name };
}

beforeEach(async () => {
  if (!(await requireDb())) {
    throw new Error("SPEC-INFRA: database required");
  }

  await cleanDatabase();
});

describe("account resource acceptance", () => {
  test("control: owner creates, reads and renames within their account", async () => {
    const owner = await user("items-owner@gmail.com");

    const created = await request(owner.cookie, "POST", "/", {
      name: "First",
      category: "Tools",
    });

    expect(created.status).toBe(200);

    const row = await record(created);

    expect(row.accountId).toBe(owner.account.id);

    const get = await request(owner.cookie, "GET", `/${row.id}`);

    expect(get.status).toBe(200);

    const update = await request(owner.cookie, "PATCH", `/${row.id}`, {
      name: "Renamed",
      category: "Tools",
    });

    expect(update.status).toBe(200);

    expect(await json(update)).toMatchObject({ name: "Renamed" });

    expect(await payload(request(owner.cookie, "GET", "/"))).toMatchObject({
      data: [{ id: row.id }],
      meta: { total: 1 },
    });
  });

  test("other accounts cannot list, fetch, or rename an owned record", async () => {
    const owner = await user("items-one@gmail.com"),
      other = await user("items-two@gmail.com");

    const created = await request(owner.cookie, "POST", "/", {
      name: "Private",
      category: "Tools",
    });

    expect(created.status).toBe(200);

    const row = await record(created);

    expect(await payload(request(other.cookie, "GET", "/"))).toMatchObject({
      data: [],
    });

    expect(await status(request(other.cookie, "GET", `/${row.id}`))).toBe(404);

    expect(
      await status(
        request(other.cookie, "PATCH", `/${row.id}`, {
          name: "Tampered",
          category: "Tools",
        })
      )
    ).toBe(404);

    expect(
      await payload(request(owner.cookie, "GET", `/${row.id}`))
    ).toMatchObject({ name: "Private", category: "Tools" });
  });

  test.each(["member", "viewer"])(
    "%s reads but cannot mutate",
    async (role) => {
      const owner = await user(`items-${role}@gmail.com`);

      const created = await request(owner.cookie, "POST", "/", {
        name: "Visible",
        category: "Tools",
      });

      expect(created.status).toBe(200);

      const row = await record(created);

      await db
        .update(accountMemberships)
        .set({ role })
        .where(eq(accountMemberships.id, owner.membership.id));

      expect(await status(request(owner.cookie, "GET", "/"))).toBe(200);

      expect(
        await status(
          request(owner.cookie, "POST", "/", {
            name: "Denied",
            category: "Tools",
          })
        )
      ).toBe(403);

      expect(
        await status(
          request(owner.cookie, "PATCH", `/${row.id}`, {
            name: "Denied",
            category: "Tools",
          })
        )
      ).toBe(403);
    }
  );

  test("control: admin can create", async () => {
    const owner = await user("items-admin@gmail.com");

    await db
      .update(accountMemberships)
      .set({ role: "admin" })
      .where(eq(accountMemberships.id, owner.membership.id));

    expect(
      await status(
        request(owner.cookie, "POST", "/", {
          name: "Allowed",
          category: "Tools",
        })
      )
    ).toBe(200);
  });

  test("revoked membership denies an existing session immediately", async () => {
    const owner = await user("items-revoked@gmail.com");

    expect(await status(request(owner.cookie, "GET", "/"))).toBe(200);

    await db
      .update(accountMemberships)
      .set({ revokedAt: now() })
      .where(eq(accountMemberships.id, owner.membership.id));

    expect(await status(request(owner.cookie, "GET", "/"))).toBe(403);
  });

  test("client ownership fields cannot create data in another account", async () => {
    const owner = await user("items-forge@gmail.com"),
      other = await user("items-target@gmail.com");

    const result = await request(owner.cookie, "POST", "/", {
      name: "Forged",
      category: "Tools",
      accountId: other.account.id,
    });

    expect([400, 422]).toContain(result.status);

    expect(await payload(request(other.cookie, "GET", "/"))).toMatchObject({
      data: [],
    });
  });
  test("client selectors cannot change the session account even for a member of both accounts", async () => {
    const owner = await user("selector-owner@gmail.com"),
      other = await user("selector-other@gmail.com");

    await db.insert(accountMemberships).values({
      userId: owner.user.id,
      accountId: other.account.id,
      role: "admin",
    });
    const own = await record(
      await request(owner.cookie, "POST", "/", {
        name: "Own",
        category: "Tools",
      })
    );
    const foreign = await record(
      await request(other.cookie, "POST", "/", {
        name: "Foreign",
        category: "Tools",
      })
    );

    expect(await payload(request(owner.cookie, "GET", "/"))).toMatchObject({
      data: [{ id: own.id }],
    });
    const selected = await app.handle(
      new Request(
        `http://localhost/api/v1/items/?accountId=${other.account.id}`,
        {
          headers: { cookie: owner.cookie, "x-account-id": other.account.id },
        }
      )
    );

    if (selected.status === 429 || selected.status >= 500) {
      throw new Error("SPEC-INFRA: selector request unavailable");
    }

    expect(selected.status).toBe(200);
    expect(await json(selected)).toMatchObject({
      data: [{ id: own.id, accountId: owner.account.id }],
    });

    const createdWithSelector = await app.handle(
      new Request(
        `http://localhost/api/v1/items/?accountId=${other.account.id}`,
        {
          method: "POST",
          headers: {
            cookie: owner.cookie,
            "x-account-id": other.account.id,
            "content-type": "application/json",
          },
          body: JSON.stringify({ name: "Own selected", category: "Tools" }),
        }
      )
    );

    if (
      createdWithSelector.status === 429 ||
      createdWithSelector.status >= 500
    ) {
      throw new Error("SPEC-INFRA: selector create unavailable");
    }

    expect(createdWithSelector.status).toBe(200);
    expect(await record(createdWithSelector)).toMatchObject({
      accountId: owner.account.id,
    });

    for (const options of [
      { method: "GET" },
      {
        method: "PATCH",
        body: JSON.stringify({ name: "Redirected", category: "Tools" }),
      },
    ]) {
      const response = await app.handle(
        new Request(
          `http://localhost/api/v1/items/${foreign.id}?accountId=${other.account.id}`,
          {
            ...options,
            headers: {
              cookie: owner.cookie,
              "x-account-id": other.account.id,
              "content-type": "application/json",
            },
          }
        )
      );

      if (response.status === 429 || response.status >= 500) {
        throw new Error("SPEC-INFRA: selector request unavailable");
      }

      expect(response.status).toBe(404);
    }

    expect(
      await payload(request(other.cookie, "GET", `/${foreign.id}`))
    ).toMatchObject({ name: "Foreign", category: "Tools" });
  });
  const loan = { borrowerName: "Sam", dueDate: "2030-01-31" };

  async function drill(email: string) {
    const owner = await user(email);
    const row = await record(
      await request(owner.cookie, "POST", "/", {
        name: "Drill",
        category: "Tools",
      })
    );

    return { owner, row };
  }

  test("an item stores its category and note, and edit replaces them", async () => {
    const owner = await user("items-edit@gmail.com");
    const row = await record(
      await request(owner.cookie, "POST", "/", {
        name: "  Drill\u202E ",
        category: "Tools",
        note: "Blue case",
      })
    );

    expect(row.name).toBe("Drill");
    expect(
      await payload(request(owner.cookie, "GET", `/${row.id}`))
    ).toMatchObject({
      category: "Tools",
      note: "Blue case",
      borrowerName: null,
      dueDate: null,
    });
    expect(
      await payload(
        request(owner.cookie, "PATCH", `/${row.id}`, {
          name: "Saw",
          category: "Garden",
        })
      )
    ).toMatchObject({ name: "Saw", category: "Garden", note: null });
  });

  test("blank text and impossible dates are refused", async () => {
    const { owner, row } = await drill("items-invalid@gmail.com");

    expect(
      await status(
        request(owner.cookie, "POST", "/", { name: "   ", category: "Tools" })
      )
    ).toBe(400);

    for (const body of [
      { borrowerName: "  ", dueDate: "2030-01-31" },
      { borrowerName: "Sam", dueDate: "2030-02-30" },
      { borrowerName: "Sam" },
    ]) {
      expect([400, 422]).toContain(
        await status(
          request(owner.cookie, "POST", `/${row.id}/check-out`, body)
        )
      );
    }
  });

  test("check-out lends an item once and check-in returns it", async () => {
    const { owner, row } = await drill("items-lend@gmail.com");

    expect(
      await status(request(owner.cookie, "POST", `/${row.id}/check-in`))
    ).toBe(409);
    expect(
      await payload(request(owner.cookie, "POST", `/${row.id}/check-out`, loan))
    ).toMatchObject(loan);
    expect(
      await status(request(owner.cookie, "POST", `/${row.id}/check-out`, loan))
    ).toBe(409);
    expect(await payload(request(owner.cookie, "GET", "/"))).toMatchObject({
      data: [loan],
    });
    expect(
      await payload(request(owner.cookie, "POST", `/${row.id}/check-in`))
    ).toMatchObject({ borrowerName: null, dueDate: null });
  });

  test("delete removes the item", async () => {
    const { owner, row } = await drill("items-delete@gmail.com");

    expect(await status(request(owner.cookie, "DELETE", `/${row.id}`))).toBe(
      204
    );
    expect(await status(request(owner.cookie, "GET", `/${row.id}`))).toBe(404);
    expect(await status(request(owner.cookie, "DELETE", `/${row.id}`))).toBe(
      404
    );
  });

  test("another account cannot delete, lend or return an item", async () => {
    const { owner, row } = await drill("items-mine@gmail.com");
    const other = await user("items-theirs@gmail.com");

    expect(
      await status(request(other.cookie, "POST", `/${row.id}/check-out`, loan))
    ).toBe(404);
    await request(owner.cookie, "POST", `/${row.id}/check-out`, loan);
    expect(
      await status(request(other.cookie, "POST", `/${row.id}/check-in`))
    ).toBe(404);
    expect(await status(request(other.cookie, "DELETE", `/${row.id}`))).toBe(
      404
    );
    expect(
      await payload(request(owner.cookie, "GET", `/${row.id}`))
    ).toMatchObject(loan);
  });

  test.each(["member", "viewer"])(
    "%s cannot delete, lend or return",
    async (role) => {
      const { owner, row } = await drill(`items-lend-${role}@gmail.com`);

      await db
        .update(accountMemberships)
        .set({ role })
        .where(eq(accountMemberships.id, owner.membership.id));

      expect(await status(request(owner.cookie, "DELETE", `/${row.id}`))).toBe(
        403
      );
      expect(
        await status(
          request(owner.cookie, "POST", `/${row.id}/check-out`, loan)
        )
      ).toBe(403);
      expect(
        await status(request(owner.cookie, "POST", `/${row.id}/check-in`))
      ).toBe(403);
    }
  );
});
