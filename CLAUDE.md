# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-user personal app (Vietnamese UI, VND). Phase 1 = gym tracking + expense tracking + a home page with today's summary. Planned later, each as its own design: email, messages, Facebook notifications, YouTube study videos, and a daily AI digest. Design and plan: `docs/superpowers/specs/2026-12-09-gym-expense-tracker-design.md` and `docs/superpowers/plans/2026-12-09-gym-expense-tracker.md`.

## Commands

```bash
npm run dev                         # dev server (localhost)
npm run build && npm start          # production build; binds 127.0.0.1 unless HOST is set
npx vitest run                      # all tests
npx vitest run src/lib/expenses/parse.test.ts -t "hom qua"   # one file / one test name
npm run import:exercises            # download ~880 exercises (free-exercise-db) into the DB
npm run check                       # svelte-check / types
```

Env vars: `DB_PATH` (default `data/app.db`, gitignored), `HOST`, `PORT`, `ORIGIN` (needed by adapter-node's CSRF check when reached via another host name, e.g. `ORIGIN=http://192.168.1.10:3000` from a phone).

## Architecture

SvelteKit **v3** (TypeScript) + SQLite (better-sqlite3, Drizzle typings). Things that differ from older SvelteKit and will trip you up:

- No `svelte.config.js` (it is an error). Config goes in `sveltekit({...})` in `vite.config.ts`.
- Import alias is `#lib/...` (defined in `package.json` `imports`), not `$lib`. Inside `src/lib` use relative imports.
- TypeScript is pinned to `^6` for SvelteKit's peer range.

Data flow: routes (`src/routes/*/+page.server.ts`) call repository modules in `src/lib/server/` (`expenses.ts`, `exercises.ts`, `gym.ts`, `summary.ts`) which take a `Db` (`{ sqlite, orm }` from `getDb()`). Tests use `getDb(':memory:')`. The browser never touches the DB.

Rules that keep public hosting possible later:
- Every table has `owner_id`; every query filters on `OWNER_ID` (`src/lib/server/schema.ts`). Never write a query without it.
- `src/hooks.server.ts` is the single place auth will go; today it always sets `locals.ownerId = OWNER_ID`.
- There is no login. Default bind is localhost; do not expose to the public internet before auth exists.

Gotchas:
- The table DDL lives in `src/lib/server/db.ts` (`CREATE TABLE IF NOT EXISTS`, no migration tool) and the Drizzle definitions in `schema.ts`. Change both together; altering an existing column needs a manual migration.
- "Today" is always Asia/Ho_Chi_Minh (`src/lib/dates.ts`). Never use `new Date().toISOString().slice(0,10)` for a user-facing date.
- Money is integer VND. Expense text parsing (`src/lib/expenses/parse.ts`) is rule-based and pure; a bare number counts as an amount only if >= 1000.
- `getDailySummary()` (`src/lib/server/summary.ts`) is the entry point the future daily digest should call.

## Repository conventions

- Develop on branch `claude/admiring-archimedes-glf6zw`; do not open a PR unless asked.
