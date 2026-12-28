# Repository Guidelines

This template is used to build apps with Customware (CW). Customware is the building platform, not the app's name or identity; use the product's own name and branding. These are the main instructions that autonomous agents must follow when working in this repository.

## Documentation

Quick pointers:

- Repository-wide implementation rules: `docs/engineering/code-rules.md`.
- Production application, API, query, and data design: `docs/engineering/application-design.md`.
- Speedy Router structure and APIs: `docs/main.md#routing`.
- Vite+ commands, hooks, and monorepo behavior: `docs/vite-plus.md`.
- UI and interaction rules: `docs/design/design.md`.
- Current browser routes and API endpoints: `docs/platform/routes.md`.
- Runtime logging and diagnostics: `docs/engineering/observability.md`.

**IMPORTANT: Before planning, implementing, or reviewing a change, read `docs/main.md`, `docs/engineering/code-rules.md`, `docs/engineering/application-design.md`, and the documentation for every affected system.**

Settle contracts and outlines to these engineering rules before any worker starts, for every app including small and single-user ones: cursor-paged lists, optimistic predictable changes, `Button` + `Spinner` pending submits, and invalidation of exactly the queries a write changes. See [application design](docs/engineering/application-design.md) for each rule and its reason.

Put disposable local evidence under ignored root `tmp/`; never commit secrets or sensitive diagnostic payloads.

Task-maintained documentation must always match the current implementation. Remove superseded values, add newly introduced behavior, and update anything changed by the task. Add a focused document only when the subject cannot remain clear in an existing one.

**NEVER edit or remove the system-admin-owned `docs/engineering/code-rules.md` or `docs/engineering/application-design.md`. If a task appears to need a change to either, complete the application work and report the conflict through the task workflow.**

## Installed Dependency References

When using an installed package, verify unfamiliar or uncertain APIs against the installed version instead of guessing. For example, for Speedy Router, inspect its `node_modules/` type declarations for API signatures, its Markdown files for documentation, and its JavaScript source when specific behavior needs clarification. Use the package's official documentation when broader explanation is needed.

## Project Structure & Module Organization

- `apps/app/` – React 19 SPA using Speedy Router, TanStack Query, shadcn components on Base UI, and Tailwind CSS v4. Route configuration is in `apps/app/app/routes.ts`; route modules, layouts, components, and browser utilities live under `apps/app/app/`. The client build outputs to `build/client`.
- `apps/api/` – Hono + tRPC API with SQLite persistence through Drizzle. Contracts live in `apps/api/src/contracts`, business orchestration in `apps/api/src/services`, database ownership under `apps/api/src/db`, and tRPC procedures in `apps/api/src/trpc`. The server build outputs to `build/server/start.js`.
- `packages/shared/` – Source-level values and contracts consumed by both applications.
- `tests/` – Existing unit, integration, and isolated Playwright infrastructure. The autonomous task workflow decides what verification a task requires.
- `build/client/` and `build/server/` – Generated build artifacts. Never edit generated output directly; rebuild it.

The start page and Notes and Todos API are temporary teaching examples. Follow the task-intent cleanup requirements in `README.md`; learning from an example does not authorize retaining its sample domain, records, routes, or migrations in the finished product.

## Build and Development Commands

For Vite+ behavior and pitfalls, read `docs/vite-plus.md`.

- `pnpm dev` – Starts the app and API development tasks.
- `pnpm build` – Builds `build/client` and `build/server`.
- `pnpm start` – Runs the built Hono server.
- `pnpm run check` – Runs type-aware linting and type checking on application source under `apps/` and `packages/`. Use this command for those checks; a separate type-check command is unnecessary.
- `pnpm test` – Runs the existing unit and integration suite through Vite+.
- `pnpm db:generate` – Generates Drizzle migrations from schema changes.
- `pnpm db:migrate` – Applies SQLite migrations.
- `pnpm e2e` – Builds and runs Playwright with its isolated E2E database lifecycle.
- `pnpm prepare` – Refreshes Vite+ hooks and agent integration.

## Autonomous Task Workflow

**THIS SECTION IS NON-NEGOTIABLE. Work autonomously on the current task until it is complete and always finish through the task completion system.**

### Context Management

Re-read files whenever needed, especially after conversation compaction:

- `README.md` for the project overview and repository conventions.
- `AGENTS.md` for operational instructions.
- `docs/main.md`, `docs/engineering/code-rules.md`, and the focused documents relevant to the task.
- `.tasks/task.md` for the task's authoritative requirements.
- Project-local skills under `.agents/skills/<skill-name>/SKILL.md` when task instructions reference a skill by name.

### Rules

- Follow every skill referenced by the task instructions.
- **The main agent ALWAYS finishes the task with the command in `.tasks/completion.md`; the task is not complete until it succeeds.** Subagents report to the main agent and never run it.
- Never delete, rename, or manually mark task files to simulate completion.
- Run it only after every required implementation, documentation, review, and verification phase has finished.
- Run the checks and behavioral verification required by the active task workflow near the end of the task.
- Documentation-only changes do not require executable checks unless the task workflow says otherwise.
- If context is compacted or the conversation becomes long, re-read the task and instructions and continue executing. Do not summarize and stop.

Example (each run's script path is in `.tasks/completion.md`):

```bash
node /tmp/cw-task-<id>/task_complete.mjs --summary "Implemented feature X with Y approach"
```

Add `--blocked` only when a required outcome depends on something the task cannot change in its code (an outside service, account, access or setting) and you have confirmed it; the summary then says what is blocked, why, and what was done.
