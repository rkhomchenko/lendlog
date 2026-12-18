export const ITEMS_QUERY_KEYS = {
  all: (accountId: string) => ["items", accountId] as const,
  page: (accountId: string, page: number) => ["items", accountId, page] as const
};

export const ITEMS_PAGE_SIZE = 20;

export const ITEM_LIMITS = {
  name: 100,
  category: 50,
  note: 500,
  borrowerName: 100
} as const;
