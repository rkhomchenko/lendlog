import { useCallback, useState } from "react";

import { ROLE } from "@/lib/acl/acl.types.generated";
import { useMe } from "@/lib/session";

import { useItems } from "../../Items.queries";
import type { IItemsPageView } from "./ItemsPage.types";

export function useItemsPage(): IItemsPageView {
  const me = useMe();
  const accountId = me.data?.account.id;
  const [page, setPage] = useState(1);
  const query = useItems(accountId, page);
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);

  /* The last item of a page was deleted, or the account changed. */
  if (query.data !== undefined && page > totalPages) {
    setPage(totalPages);
  }

  const onPrevious = useCallback(() => {
    setPage((current) => Math.max(1, current - 1));
  }, []);
  const onNext = useCallback(() => {
    setPage((current) => current + 1);
  }, []);
  const onRetry = useCallback(() => {
    void query.refetch();
  }, [query]);
  const role = me.data?.role;

  return {
    accountId,
    items: query.data?.data ?? [],
    isLoading: query.isPending,
    hasError: query.isError,
    isRetrying: query.isFetching,
    canWrite: role === ROLE.owner || role === ROLE.admin,
    page,
    totalPages,
    onPrevious,
    onNext,
    onRetry
  };
}
