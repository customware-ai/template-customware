# Repository Guidelines

This template is used to build apps with Customware (CW). Customware is the building platform, not the app's name or identity; use the product's own name and branding.

## Autonomous Task Workflow

**THIS SECTION IS NON-NEGOTIABLE. Work autonomously on the current task until it is complete and always finish through the task completion system.**

- Follow every skill the task names (`.agents/skills/<skill-name>/SKILL.md`).
- After compaction or in a long conversation, re-read `.tasks/task.md`, `README.md`, `AGENTS.md`, `docs/main.md`, `docs/engineering/code-rules.md`, `docs/engineering/application-design.md` and the documents relevant to the task, then continue; never summarize and stop.
- **Only the orchestrator finishes the task, by running its completion command once every implementation, documentation, review and verification step the task requires is done. The task is not complete until that command succeeds.** Subagents report to the orchestrator and never run it.
- Never delete, rename, or edit task files to simulate completion.

## Documentation

**IMPORTANT: Before planning, implementing, or reviewing a change, read `docs/main.md` (the documentation index), `docs/engineering/code-rules.md`, `docs/engineering/application-design.md`, and the documentation for every affected system.**

Settle contracts and outlines to these engineering rules before any worker starts, for every app including small and single-user ones: cursor-paged lists, optimistic predictable changes, `Button` + `Spinner` pending submits, and invalidation of exactly the queries a write changes. See [application design](docs/engineering/application-design.md) for each rule and its reason.

Put disposable local evidence under ignored root `tmp/`; never commit secrets or sensitive diagnostic payloads.

Task-maintained documentation must always match the current implementation. Remove superseded values, add newly introduced behavior, and update anything changed by the task. Add a focused document only when the subject cannot remain clear in an existing one.

**NEVER edit or remove the system-admin-owned `docs/engineering/code-rules.md` or `docs/engineering/application-design.md`. If a task appears to need a change to either, complete the application work and report the conflict through the task workflow.**

## Installed Dependency References

Verify unfamiliar or uncertain APIs, such as Speedy Router's, against the installed version in `node_modules/` (type declarations, Markdown docs, then source) instead of guessing.

## Project Structure & Module Organization

- `apps/app/` – React 19 SPA on Speedy Router. Route configuration is in `apps/app/app/routes.ts`; route modules, layouts, components, and browser utilities live under `apps/app/app/`. The client build outputs to `build/client`.
- `apps/api/` – Hono + tRPC API with SQLite through Drizzle. Contracts live in `apps/api/src/contracts`, business orchestration in `apps/api/src/services`, database ownership under `apps/api/src/db`, and tRPC procedures in `apps/api/src/trpc`. The server build outputs to `build/server/start.js`.
- `packages/shared/` – Source-level values and contracts consumed by both applications.
- `tests/` – Existing unit, integration, and isolated Playwright infrastructure. The autonomous task workflow decides what verification a task requires.
- `build/client/` and `build/server/` – Generated build artifacts. Never edit generated output directly; rebuild it.

Both applications run every function that can fail, every async operation and all structured concurrency through better-result ([code rules](docs/engineering/code-rules.md#betterresult-error-handling)).

The start page and Notes and Todos API are temporary teaching examples. Follow the task-intent cleanup requirements in `README.md`; learning from an example does not authorize retaining its sample domain, records, routes, or migrations in the finished product.

## Build and Development Commands

- `pnpm dev` – Starts the app and API development tasks.
- `pnpm build` – Builds `build/client` and `build/server`.
- `pnpm start` – Runs the built Hono server.
- `pnpm run check` – Runs type-aware linting and type checking on application source under `apps/` and `packages/`. Use this command for those checks; a separate type-check command is unnecessary.
- `pnpm test` – Runs the existing unit and integration suite through Vite+.
- `pnpm db:generate` – Generates Drizzle migrations from schema changes.
- `pnpm db:migrate` – Applies SQLite migrations.
- `pnpm e2e` – Builds and runs Playwright with its isolated E2E database lifecycle.
- `pnpm prepare` – Refreshes Vite+ hooks and agent integration.
