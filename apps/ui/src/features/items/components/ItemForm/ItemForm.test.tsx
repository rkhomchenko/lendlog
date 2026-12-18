import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { renderItems } from "../../../../../tests/render-items";
import ItemForm from "./ItemForm";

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

it("sends a new item", async () => {
  await renderItems(<ItemForm accountId='demo' />);
  await userEvent.type(screen.getByLabelText("Name"), "Drill");
  await userEvent.type(screen.getByLabelText("Category"), "Tools");
  await userEvent.click(screen.getByRole("button", { name: "Add item" }));
  await waitFor(() => {
    expect(api.POST).toHaveBeenCalledWith("/api/v1/items/", {
      body: { name: "Drill", category: "Tools", note: "" }
    });
  });
});

it("says which fields are missing and sends nothing", async () => {
  await renderItems(<ItemForm accountId='demo' />);
  await userEvent.click(screen.getByRole("button", { name: "Add item" }));
  expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
  expect(api.POST).not.toHaveBeenCalled();
});
