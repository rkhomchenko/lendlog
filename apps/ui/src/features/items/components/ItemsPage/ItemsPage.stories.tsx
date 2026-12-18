import { MemoryRouter } from "react-router-dom";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AppPageHeaderProvider } from "@/components/core/AppPage/AppPageHeaderProvider";

import ItemsPage from "./ItemsPage";

const meta: Meta<typeof ItemsPage> = {
  title: "Features/Items/ItemsPage",
  component: ItemsPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <AppPageHeaderProvider>
            <Story />
          </AppPageHeaderProvider>
        </MemoryRouter>
      </QueryClientProvider>
    )
  ]
};

export default meta;

type IStory = StoryObj<typeof ItemsPage>;

export const Default: IStory = {};
