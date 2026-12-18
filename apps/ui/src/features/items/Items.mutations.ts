import {
  type UseMutationResult,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";

import { ITEMS_QUERY_KEYS } from "./Items.constants";
import type { IItemValues, ILoanValues } from "./Items.types";

/*
 * Refresh on failure too: a refused check-out means someone else changed the
 * item, and the list on screen is out of date.
 */
function useItemsMutation<TInput>(
  accountId: string,
  mutationFn: (input: TInput) => Promise<void>
): UseMutationResult<void, Error, TInput> {
  const client = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: async () => {
      await client.invalidateQueries({
        queryKey: ITEMS_QUERY_KEYS.all(accountId)
      });
    }
  });
}

export function useSaveItem(
  accountId: string
): UseMutationResult<
  void,
  Error,
  { readonly id?: string; readonly values: IItemValues }
> {
  return useItemsMutation(accountId, async ({ id, values }) => {
    if (id === undefined) {
      await apiClient.POST("/api/v1/items/", { body: values });
    } else {
      await apiClient.PATCH("/api/v1/items/{id}", {
        params: { path: { id } },
        body: values
      });
    }
  });
}

export function useDeleteItem(
  accountId: string
): UseMutationResult<void, Error, string> {
  return useItemsMutation(accountId, async (id: string) => {
    await apiClient.DELETE("/api/v1/items/{id}", { params: { path: { id } } });
  });
}

export function useCheckOutItem(
  accountId: string
): UseMutationResult<
  void,
  Error,
  { readonly id: string; readonly loan: ILoanValues }
> {
  return useItemsMutation(accountId, async ({ id, loan }) => {
    await apiClient.POST("/api/v1/items/{id}/check-out", {
      params: { path: { id } },
      body: loan
    });
  });
}

export function useCheckInItem(
  accountId: string
): UseMutationResult<void, Error, string> {
  return useItemsMutation(accountId, async (id: string) => {
    await apiClient.POST("/api/v1/items/{id}/check-in", {
      params: { path: { id } }
    });
  });
}
