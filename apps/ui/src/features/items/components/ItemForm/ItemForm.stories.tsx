import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import ItemForm from "./ItemForm";

const meta: Meta<typeof ItemForm> = {
  title: "Features/Items/ItemForm",
  component: ItemForm,
  args: { accountId: "demo" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    )
  ]
};

export default meta;

type IStory = StoryObj<typeof ItemForm>;

export const Default: IStory = {};
