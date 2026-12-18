import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../tests/query-wrapper";
import type { IItem } from "../../Items.types";
import { useItemRow } from "./ItemRow.hooks";

vi.mock("@/lib/api/client", () => ({ apiClient: {} }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ i18n: { language: "en" } })
}));

const item: IItem = {
  id: "1",
  accountId: "a",
  name: "Drill",
  category: "Tools",
  note: null,
  borrowerName: "Sam",
  dueDate: "2030-01-31",
  createdAt: "2030-01-01T00:00:00Z",
  updatedAt: "2030-01-01T00:00:00Z"
};

it("keeps the due day in every time zone and switches modes", () => {
  const { result } = renderHook(
    () => useItemRow({ accountId: "a", item, canWrite: true }),
    { wrapper: createQueryWrapper() }
  );

  expect(result.current.loan?.dueDate).toBe("Jan 31, 2030");
  act(() => {
    result.current.onEdit();
  });
  expect(result.current.mode).toBe("edit");
  act(() => {
    result.current.onClose();
  });
  expect(result.current.mode).toBe("view");
});
