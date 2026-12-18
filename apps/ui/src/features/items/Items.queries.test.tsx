import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../tests/query-wrapper";
import { useItems } from "./Items.queries";

const api = vi.hoisted(() => ({ GET: vi.fn() }));

vi.mock("@/lib/api/client", () => ({ apiClient: api }));
beforeEach(() => {
  vi.resetAllMocks();
});

const answer = (accountId: string) => ({
  data: {
    data: [{ id: "1", accountId, name: "Drill" }],
    meta: { page: 2, totalPages: 2 }
  }
});

it("asks for the chosen page of the active account", async () => {
  api.GET.mockResolvedValue(answer("a"));
  const { result } = renderHook(() => useItems("a", 2), {
    wrapper: createQueryWrapper()
  });

  await waitFor(() => {
    expect(result.current.data?.data).toHaveLength(1);
  });
  expect(api.GET.mock.calls[0]?.[1]).toMatchObject({
    params: { query: { page: 2 } }
  });
});

it("refuses an answer that belongs to another account", async () => {
  api.GET.mockResolvedValue(answer("b"));
  const { result } = renderHook(() => useItems("a", 1), {
    wrapper: createQueryWrapper()
  });

  await waitFor(() => {
    expect(result.current.isError).toBe(true);
  });
  expect(result.current.data).toBeUndefined();
});
