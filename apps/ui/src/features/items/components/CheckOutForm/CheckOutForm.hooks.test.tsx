import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../tests/query-wrapper";
import { useCheckOutForm } from "./CheckOutForm.hooks";

vi.mock("@/lib/api/client", () => ({ apiClient: {} }));

it("starts idle, with nothing wrong", () => {
  const { result } = renderHook(
    () => useCheckOutForm({ accountId: "a", itemId: "1", onDone: vi.fn() }),
    { wrapper: createQueryWrapper() }
  );

  expect(result.current.isSaving).toBe(false);
  expect(result.current.hasFailed).toBe(false);
});
