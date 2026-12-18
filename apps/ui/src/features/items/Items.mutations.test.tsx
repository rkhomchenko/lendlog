import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../tests/query-wrapper";
import {
  useCheckInItem,
  useCheckOutItem,
  useDeleteItem,
  useSaveItem
} from "./Items.mutations";

const api = vi.hoisted(() => ({
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn()
}));

vi.mock("@/lib/api/client", () => ({ apiClient: api }));
beforeEach(() => {
  vi.resetAllMocks();
  api.POST.mockResolvedValue({});
  api.PATCH.mockResolvedValue({});
  api.DELETE.mockResolvedValue({});
});

const wrap = <T,>(hook: () => T) =>
  renderHook(hook, { wrapper: createQueryWrapper() }).result;

const values = { name: "Drill", category: "Tools", note: "" };

it("creates a new item and edits an existing one", async () => {
  const save = wrap(() => useSaveItem("a"));

  await act(() => save.current.mutateAsync({ values }));
  await act(() => save.current.mutateAsync({ id: "1", values }));
  expect(api.POST).toHaveBeenCalledWith("/api/v1/items/", { body: values });
  expect(api.PATCH).toHaveBeenCalledWith("/api/v1/items/{id}", {
    params: { path: { id: "1" } },
    body: values
  });
});

it("lends, returns and deletes by id", async () => {
  const out = wrap(() => useCheckOutItem("a"));
  const back = wrap(() => useCheckInItem("a"));
  const drop = wrap(() => useDeleteItem("a"));
  const loan = { borrowerName: "Sam", dueDate: "2030-01-31" };

  await act(() => out.current.mutateAsync({ id: "1", loan }));
  await act(() => back.current.mutateAsync("1"));
  await act(() => drop.current.mutateAsync("1"));
  expect(api.POST).toHaveBeenCalledWith("/api/v1/items/{id}/check-out", {
    params: { path: { id: "1" } },
    body: loan
  });
  expect(api.POST).toHaveBeenCalledWith("/api/v1/items/{id}/check-in", {
    params: { path: { id: "1" } }
  });
  expect(api.DELETE).toHaveBeenCalledWith("/api/v1/items/{id}", {
    params: { path: { id: "1" } }
  });
});
