import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import CheckOutForm from "./CheckOutForm";

const meta: Meta<typeof CheckOutForm> = {
  title: "Features/Items/CheckOutForm",
  component: CheckOutForm,
  args: { accountId: "demo", itemId: "1", onDone: () => undefined },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    )
  ]
};

export default meta;

type IStory = StoryObj<typeof CheckOutForm>;

export const Default: IStory = {};
