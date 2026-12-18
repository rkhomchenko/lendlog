# Lendlog

Lendlog is a team equipment lending tracker: a team records its equipment and
who has borrowed it.

See [planned features](docs/product/planned-features.md) for what is coming.

## Develop

Run `./setup.sh --up` to prepare and start the local stack. Configuration lives
in `infra/compose/compose/.env`; inspect it before enabling optional services.

- API: `apps/api` — read `apps/api/AGENT_CONTRACT.md` before changes.
- UI: `apps/ui` — read `apps/ui/AGENT_CONTRACT.md` before changes.
- Runtime: `infra/compose`; use `infra/compose/compose/dev.sh` for Compose operations.

Run `bun run check` at the root and `bun run validate` in each changed app.
See `AGENTS.md` for structured verification and `CONTRIBUTING.md` for policies.
