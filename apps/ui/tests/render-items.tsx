import type { ReactElement } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";

import items from "../src/lib/i18n/locales/en/items.json";

/* Renders an Items component with the real English strings. */
export async function renderItems(element: ReactElement) {
  const i18n = createInstance();

  await i18n.init({
    resources: { en: { items } },
    lng: "en",
    defaultNS: "items",
    interpolation: { escapeValue: false }
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });

  return render(element, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>
        <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
      </QueryClientProvider>
    )
  });
}
