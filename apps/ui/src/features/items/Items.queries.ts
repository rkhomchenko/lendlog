import { type UseQueryResult, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/ApiError";
import { apiClient } from "@/lib/api/client";

import { ITEMS_PAGE_SIZE, ITEMS_QUERY_KEYS } from "./Items.constants";
import type { IItemsPage } from "./Items.types";

export function useItems(
  accountId: string | undefined,
  page: number
): UseQueryResult<IItemsPage> {
  return useQuery({
    queryKey: ITEMS_QUERY_KEYS.page(accountId ?? "anonymous", page),
    enabled: accountId !== undefined,
    queryFn: async ({ signal }): Promise<IItemsPage> => {
      const { data } = await apiClient.GET("/api/v1/items/", {
        params: { query: { page, limit: ITEMS_PAGE_SIZE } },
        signal
      });

      /* The session can switch account while a request is in flight. */
      if (
        data === undefined ||
        data.data.some((item) => item.accountId !== accountId)
      ) {
        throw new ApiError(0, { message: "Account changed during request" });
      }

      return data;
    }
  });
}
