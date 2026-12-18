import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../tests/query-wrapper";
import { useItemForm } from "./ItemForm.hooks";

vi.mock("@/lib/api/client", () => ({ apiClient: {} }));

it("starts idle, with nothing wrong", () => {
  const { result } = renderHook(() => useItemForm({ accountId: "a" }), {
    wrapper: createQueryWrapper()
  });

  expect(result.current.isSaving).toBe(false);
  expect(result.current.hasFailed).toBe(false);
});
