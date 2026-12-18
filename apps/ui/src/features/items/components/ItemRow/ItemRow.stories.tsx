import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import ItemRow from "./ItemRow";

const meta: Meta<typeof ItemRow> = {
  title: "Features/Items/ItemRow",
  component: ItemRow,
  args: {
    accountId: "demo",
    canWrite: true,
    item: {
      id: "1",
      accountId: "demo",
      name: "Drill",
      category: "Tools",
      note: null,
      borrowerName: null,
      dueDate: null,
      createdAt: "2030-01-01T00:00:00Z",
      updatedAt: "2030-01-01T00:00:00Z"
    }
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    )
  ]
};

export default meta;

type IStory = StoryObj<typeof ItemRow>;

export const Default: IStory = {};
