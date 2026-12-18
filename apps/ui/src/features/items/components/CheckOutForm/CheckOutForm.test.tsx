import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { renderItems } from "../../../../../tests/render-items";
import CheckOutForm from "./CheckOutForm";

const api = vi.hoisted(() => ({
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn()
}));

vi.mock("@/lib/api/client", () => ({ apiClient: api }));

beforeEach(() => {
  vi.clearAllMocks();
  api.POST.mockResolvedValue({});
});

it("lends to the named borrower until the due date", async () => {
  const onDone = vi.fn();

  await renderItems(
    <CheckOutForm accountId='demo' itemId='1' onDone={onDone} />
  );
  await userEvent.type(screen.getByLabelText("Due date"), "2030-01-31");
  await userEvent.type(screen.getByLabelText("Borrower"), "Sam");
  await userEvent.click(screen.getByRole("button", { name: "Lend item" }));
  await waitFor(() => {
    expect(onDone).toHaveBeenCalled();
  });
  expect(api.POST).toHaveBeenCalledWith("/api/v1/items/{id}/check-out", {
    params: { path: { id: "1" } },
    body: { borrowerName: "Sam", dueDate: "2030-01-31" }
  });
});
