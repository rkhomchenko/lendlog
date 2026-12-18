import { expect, test } from "bun:test";

import { isCalendarDate } from "../../../src/api/items/items.utils";

test("only real calendar days are dates", () => {
  expect(isCalendarDate("2028-02-29")).toBe(true);
  expect(isCalendarDate("2030-02-29")).toBe(false);
  expect(isCalendarDate("2030-13-01")).toBe(false);
});
