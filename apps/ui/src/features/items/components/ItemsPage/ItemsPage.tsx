import type { FC } from "react";

import { useNamespace } from "@/lib/i18n/useNamespace";

import { AppPage } from "@/components/core/AppPage";
import { QueryErrorState } from "@/components/core/QueryErrorState";
import { Button } from "@/components/ui/button";

import { ItemForm } from "../ItemForm";
import { ItemRow } from "../ItemRow";
import { useItemsPage } from "./ItemsPage.hooks";

const ItemsPage: FC = () => {
  const { t } = useNamespace("items");
  const {
    accountId,
    items,
    isLoading,
    hasError,
    isRetrying,
    canWrite,
    page,
    totalPages,
    onPrevious,
    onNext,
    onRetry
  } = useItemsPage();
  const rows =
    accountId === undefined
      ? []
      : items.map((item) => (
          <ItemRow
            key={item.id}
            accountId={accountId}
            item={item}
            canWrite={canWrite}
          />
        ));

  return (
    <AppPage
      pageTitle={t("features.items.title")}
      title={t("features.items.title")}
      subtitle={t("features.items.subtitle")}
    >
      {canWrite && accountId !== undefined ? (
        <section className='border-border-strong/40 bg-panel rounded-2xl border p-4'>
          <ItemForm key={accountId} accountId={accountId} />
        </section>
      ) : null}
      {isLoading ? (
        <p role='status' aria-live='polite'>
          {t("common.loading")}
        </p>
      ) : null}
      {hasError ? (
        <QueryErrorState
          message={t("features.items.errors.load")}
          retryLabel={t("features.items.retry")}
          onRetry={onRetry}
          isRetrying={isRetrying}
        />
      ) : null}
      {!isLoading && !hasError && items.length === 0 ? (
        <p className='text-muted-foreground text-sm'>
          {t("features.items.empty")}
        </p>
      ) : null}
      <ul className='flex flex-col gap-3'>{rows}</ul>
      {totalPages > 1 ? (
        <nav
          aria-label={t("features.items.pages")}
          className='flex items-center gap-3'
        >
          <Button
            type='button'
            variant='outline'
            onClick={onPrevious}
            disabled={page <= 1}
          >
            {t("features.items.previous")}
          </Button>
          <span className='text-muted-foreground text-sm'>
            {t("features.items.pageOf", { page, total: totalPages })}
          </span>
          <Button
            type='button'
            variant='outline'
            onClick={onNext}
            disabled={page >= totalPages}
          >
            {t("features.items.next")}
          </Button>
        </nav>
      ) : null}
    </AppPage>
  );
};

ItemsPage.displayName = "ItemsPage";

export default ItemsPage;
export { ItemsPage };
