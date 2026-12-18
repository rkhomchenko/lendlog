import { renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { useItemsPage } from "./ItemsPage.hooks";

const state = vi.hoisted(() => ({ role: "owner", error: false }));

vi.mock("@/lib/session", () => ({
  useMe: () => ({ data: { account: { id: "a" }, role: state.role } })
}));
vi.mock("../../Items.queries", () => ({
  useItems: () => ({
    data: undefined,
    isPending: false,
    isFetching: false,
    isError: state.error,
    refetch: vi.fn()
  })
}));
beforeEach(() => {
  state.role = "owner";
  state.error = false;
});

it("only owners and admins may write", () => {
  const { result, rerender } = renderHook(() => useItemsPage());

  expect(result.current.canWrite).toBe(true);
  state.role = "member";
  rerender();
  expect(result.current.canWrite).toBe(false);
});

it("a failed list is reported as an error", () => {
  state.error = true;
  const { result } = renderHook(() => useItemsPage());

  expect(result.current.hasError).toBe(true);
});
