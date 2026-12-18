---
kind: other
summary: The README says what Lendlog is; a doc page lists the planned features.
keywords: docs, README, introduction, planned features, roadmap
built: 2026-12-18 · #11
---

# Product intro and planned features

Documentation only.

## Where it lives

- `README.md`: product intro above "Develop".
- `docs/product/planned-features.md`: planned features, linked from the README.

## Build order

1. Page, then the README link to it.

## What cost time

- `apps/docs` is the template's docs site; product pages went in root `docs/`.

## Checks

- Diff lists only `.md` files; root `bun run check`.

## What only a person gave

Nothing.

## To build a similar one

Add a page under `docs/product/`, link it from the README.
