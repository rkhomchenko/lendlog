import { randomUUID } from "node:crypto";

import { dismissInterruptions } from "../robot/fixtures/robot";
import { walkConfig } from "./walk.config";
import { expect, test } from "./walk.fixture";

test.use({ baseURL: walkConfig.baseURL });

/* gitleaks:allow: synthetic test fixture, not a real credential */
const PASSWORD = "Strong-test-pass-1A";

test("an account keeps items, lends one and takes it back", async ({
  page,
  browser,
  walk
}) => {
  const register = async (target: typeof page): Promise<void> => {
    const email = `walk-${randomUUID()}@robot.lendlog.invalid`;
    const created = await target.request.post("/api/v1/auth/register", {
      data: { email, password: PASSWORD, firstName: "Ada", lastName: "Walk" }
    });

    expect(created.ok()).toBeTruthy();
    await target.request.post("/api/v1/auth/__test/force-verify", {
      data: { email }
    });
    await target.goto("/login");
    await target.getByLabel(/email/iu).fill(email);
    await target.getByLabel(/password/iu).fill(PASSWORD);
    await target.getByRole("button", { name: /^sign in$/iu }).click();
    await expect(target).toHaveURL(/\/dashboard/u);
  };

  const row = page.getByTestId("item-row");

  test.setTimeout(60_000);
  page.setDefaultTimeout(10_000);
  await dismissInterruptions(page);
  await register(page);

  await walk.step("Open Items from the navigation", async () => {
    await page.getByRole("link", { name: "Items" }).first().click();
    await expect(page.getByText("No items yet.")).toBeVisible();
  });

  await walk.step("Add an item with a category and a note", async () => {
    await page.getByLabel("Name").fill("Cordless drill");
    await page.getByLabel("Category").fill("Tools");
    await page.getByLabel("Note (optional)").fill("Blue case, two batteries");
    await page.getByRole("button", { name: "Add item" }).click();
    await expect(row.getByText("Available")).toBeVisible();
  });

  await walk.step("Edit the item", async () => {
    await row.getByRole("button", { name: "Edit" }).click();
    await row.getByLabel("Name").fill("Hammer drill");
    await row.getByRole("button", { name: "Save changes" }).click();
    await expect(
      row.getByRole("heading", { name: "Hammer drill" })
    ).toBeVisible();
  });

  await walk.step("Fill in who borrows it and until when", async () => {
    await row.getByRole("button", { name: "Check out" }).click();
    await row.getByLabel("Borrower").fill("Sam Neighbour");
    await row.getByLabel("Due date").fill("2030-01-31");
  });

  await walk.step("See it is lent, to whom and until when", async () => {
    await row.getByRole("button", { name: "Lend item" }).click();
    await expect(
      row.getByText("Lent to Sam Neighbour, due Jan 31, 2030")
    ).toBeVisible();
  });

  await walk.step("Another account sees none of it", async () => {
    const context = await browser.newContext({
      baseURL: walkConfig.baseURL ?? ""
    });
    const other = await context.newPage();

    await dismissInterruptions(other);
    await register(other);
    await other.goto("/items");
    await expect(other.getByText("No items yet.")).toBeVisible();
    await context.close();
  });

  await walk.step("Check it back in", async () => {
    await row.getByRole("button", { name: "Check in" }).click();
    await expect(row.getByText("Available")).toBeVisible();
  });

  await walk.step("Open notifications from the bell", async () => {
    await page.getByRole("button", { name: /notifications/iu }).click();
    await expect(page.getByRole("link", { name: /see all/iu })).toBeVisible();
    await page.keyboard.press("Escape");
  });

  await walk.step("Check the page at phone width", async () => {
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(row.getByText("Available")).toBeVisible();
  });

  await walk.step("Delete the item after confirming", async () => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await row.getByRole("button", { name: "Delete" }).click();
    await row.getByRole("button", { name: "Yes, delete" }).click();
    await expect(page.getByText("No items yet.")).toBeVisible();
  });
});
