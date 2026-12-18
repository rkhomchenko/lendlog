---
kind: account-resource
summary: Account-owned CRUD resource with state actions (check-out/in), API and page
keywords: items, lending, account scope, pagination, list page, form, robot journey
---

# Account-owned items

## Where it lives
- API: `apps/api/src/api/items/` (routes, service, schemas, utils), table
  `clients/postgres/schema/items.schema.ts`, tests `apps/api/tests/api/items/`.
- UI: `apps/ui/src/features/items/` (queries, mutations, schemas, 4 components),
  route in `app/router/routes.tsx`, nav in `components/core/AppSidebar/`.
- Robot: `e2e/robot/member.spec.ts` + `coverage.ts` + `api-coverage.ts`.
- Walkthrough: `e2e/walkthroughs/items.walk.ts`.

## Order that worked
1. `bun install --frozen-lockfile` at root, `apps/api`, `apps/ui` (new worktree has none).
2. `bun run agent:resource <Plural> --scope=account --policy=team-read-admin-write`.
   It only gives `name`, list/get/create/rename; add the rest by hand.
3. `db:generate`, then `agent:sync -- --sandbox=<id>` (migrates, regenerates ACL and
   OpenAPI types without touching the port 7330 stack).
4. UI: `bun run new:feature <Name> --i18n-namespace`, then replace the stubs.

## What cost time
- `format: "date"` accepts 2030-02-30; the database then 500s. Check the day in code.
- The cookie banner covers buttons in walkthroughs: call `dismissInterruptions(page)`
  and set short timeouts, or a blocked click eats the 5 minute limit.
- The service lint wants one concern per module and a direct
  `auditLogService.record` call in each mutating method.
- New page also needs: sidebar type union + two sidebar unit tests,
  `e2e/sidebar-nav.spec.ts`, a `budgets.md` line, a test beside every `*.hooks.ts`.

## Checks to copy
`items.routes.test.ts` (scope, roles, state conflicts), `items.walk.ts`.
