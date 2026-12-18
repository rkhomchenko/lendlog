import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { renderItems } from "../../../../../tests/render-items";
import ItemRow from "./ItemRow";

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

const item = {
  id: "1",
  accountId: "demo",
  name: "Drill",
  category: "Tools",
  note: null,
  borrowerName: null,
  dueDate: null,
  createdAt: "2030-01-01T00:00:00Z",
  updatedAt: "2030-01-01T00:00:00Z"
};

it("shows an available item with its actions to a writer", async () => {
  await renderItems(<ItemRow accountId='demo' item={item} canWrite />);
  expect(screen.getByText("Available")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Check out" }));
  expect(screen.getByLabelText("Due date")).toBeInTheDocument();
});

it("shows who has a lent item and when it is due", async () => {
  await renderItems(
    <ItemRow
      accountId='demo'
      item={{ ...item, borrowerName: "Sam", dueDate: "2030-01-31" }}
      canWrite
    />
  );
  expect(screen.getByText("Lent to Sam, due Jan 31, 2030")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Check in" }));
  expect(api.POST).toHaveBeenCalledWith("/api/v1/items/{id}/check-in", {
    params: { path: { id: "1" } }
  });
});

it("asks before deleting", async () => {
  api.DELETE.mockResolvedValue({});
  await renderItems(<ItemRow accountId='demo' item={item} canWrite />);
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(api.DELETE).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Yes, delete" }));
  expect(api.DELETE).toHaveBeenCalledOnce();
});

it("offers a reader no actions", async () => {
  await renderItems(<ItemRow accountId='demo' item={item} canWrite={false} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("can be closed when someone else lends the item first", async () => {
  const page = await renderItems(
    <ItemRow accountId='demo' item={item} canWrite />
  );

  await userEvent.click(screen.getByRole("button", { name: "Check out" }));
  page.rerender(
    <ItemRow
      accountId='demo'
      item={{ ...item, borrowerName: "Alex", dueDate: "2030-01-31" }}
      canWrite
    />
  );
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("button", { name: "Check in" })).toBeInTheDocument();
});
