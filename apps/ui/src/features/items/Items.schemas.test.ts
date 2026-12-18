import { expect, it } from "vitest";

import { checkOutSchema, itemSchema } from "./Items.schemas";

it("refuses blank names, categories and borrowers", () => {
  expect(
    itemSchema.safeParse({ name: "  ", category: "Tools", note: "" }).success
  ).toBe(false);
  expect(
    itemSchema.safeParse({ name: "Drill", category: " ", note: "" }).success
  ).toBe(false);
  expect(
    checkOutSchema.safeParse({ borrowerName: " ", dueDate: "2030-01-31" })
      .success
  ).toBe(false);
});

it("requires a due date", () => {
  expect(
    checkOutSchema.safeParse({ borrowerName: "Sam", dueDate: "" }).success
  ).toBe(false);
});
