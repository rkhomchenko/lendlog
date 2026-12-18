import type { ReactNode } from "react";

import { screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { renderItems } from "../../../../../tests/render-items";
import ItemsPage from "./ItemsPage";

const view = vi.hoisted(() => ({
  accountId: "demo",
  items: [],
  isLoading: false,
  hasError: false,
  isRetrying: false,
  canWrite: false,
  page: 1,
  totalPages: 1,
  onPrevious: vi.fn(),
  onNext: vi.fn(),
  onRetry: vi.fn()
}));

vi.mock("./ItemsPage.hooks", () => ({ useItemsPage: () => view }));
vi.mock("@/components/core/AppPage", () => ({
  AppPage: ({ children }: { readonly children: ReactNode }) => (
    <main>{children}</main>
  )
}));
beforeEach(() => {
  view.canWrite = false;
  view.hasError = false;
  view.totalPages = 1;
});

it("shows the empty state and hides the form from a reader", async () => {
  await renderItems(<ItemsPage />);
  expect(screen.getByText("No items yet.")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("gives a writer the form, and pages when there are more", async () => {
  view.canWrite = true;
  view.totalPages = 2;
  await renderItems(<ItemsPage />);
  expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
  expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
});

it("a failed list is an error, not an empty list", async () => {
  view.hasError = true;
  await renderItems(<ItemsPage />);
  expect(screen.getByText("Items could not be loaded.")).toBeInTheDocument();
  expect(screen.queryByText("No items yet.")).not.toBeInTheDocument();
});
