# Gym + Expense Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-user, free, responsive web app (phone + computer) for logging gym sessions and expenses, with a home screen showing today's workout and spending.

**Architecture:** One SvelteKit (TypeScript) app. All data access runs server-side through a small repository layer over a local SQLite file (Drizzle). Every table carries `owner_id`; a single request hook is the future auth seam. A pure `getDailySummary()` function feeds the home page and the future digest.

**Tech Stack:** TypeScript, SvelteKit, SQLite via better-sqlite3 + Drizzle, Vitest, PWA manifest.

**Spec:** `docs/superpowers/specs/2026-12-09-gym-expense-tracker-design.md`

## Global Constraints

- UI text in Vietnamese; currency VND, stored as integer dong (no floats).
- No login in phase 1; server binds to `127.0.0.1` by default, overridable via `HOST` env var.
- Every table has `owner_id INTEGER NOT NULL DEFAULT 1`; every query filters on it.
- Browser never touches the database; all reads and writes go through server load functions / actions.
- No paid or network-required service by default. The LLM expense parser is optional, off unless `LLM_API_KEY` is set.
- Secrets only from environment, never committed.
- Exercise data from free-exercise-db (Unlicense). Do not copy code from openGym or Gullak without checking their licenses.
- "Today" is computed in timezone `Asia/Ho_Chi_Minh`.

## Review Focus

- Expense text with no amount (`an trua`) → parse returns an error result, nothing saved.
- Several numbers in one line (`mua 2 ao 300k`) → amount is the one with a money suffix (300000), not the count.
- Decimal shorthand (`1.5tr`, `1,5 trieu`) → 1,500,000; thousands dots (`50.000d`) → 50,000.
- Accented and unaccented input both work (`ăn trưa 45k`, `an trua 45k`, `2 triệu`).
- A workout day boundary: an entry logged at 00:30 local time belongs to the new day, not UTC's previous day.
- Session with zero sets, or deleting an exercise that has logged history → history stays intact.
- Empty database (fresh install, catalog not imported) → home page and lists render empty states, no crash.

---

### Task 1: Project scaffold, database, auth seam

**Files:**
- Create: SvelteKit project at repo root (`package.json`, `svelte.config.js`, `vite.config.ts`, `tsconfig.json`), `static/manifest.webmanifest`
- Create: `src/lib/server/db.ts`, `src/lib/server/schema.ts`, `src/hooks.server.ts`
- Test: `src/lib/server/db.test.ts`

**Interfaces:**
- Produces: `getDb(path?: string): Db` (opens/creates SQLite file, runs migrations; `":memory:"` allowed); `OWNER_ID = 1` exported from `src/lib/server/schema.ts`; `hooks.server.ts` `handle` sets `event.locals.ownerId = OWNER_ID` (the only place auth will later go).

- [ ] **Step 1:** Write failing test `getDb(":memory:") creates all tables with owner_id` asserting each table name from the schema has an `owner_id` column.
- [ ] **Step 2:** Run `npx vitest run src/lib/server/db.test.ts`; expect FAIL (module missing).
- [ ] **Step 3:** Scaffold the app (TypeScript, Vitest), add Drizzle + better-sqlite3. Define tables in `schema.ts`: `expense_category`, `expense`, `exercise`, `workout_plan_day`, `workout_session`, `workout_set`, `body_weight`. Implement `getDb`. DB file path from `DB_PATH` env, default `data/app.db` (gitignored).
- [ ] **Step 4:** Add the `handle` hook and manifest (name, icons placeholder, `display: standalone`). Server host from `HOST` env.
- [ ] **Step 5:** Run tests; expect PASS. Run `npm run build`; expect success.
- [ ] **Step 6:** Commit `feat: scaffold app, schema, auth seam`.

### Task 2: Expense text parser (pure function)

**Files:**
- Create: `src/lib/expenses/parse.ts`
- Test: `src/lib/expenses/parse.test.ts`

**Interfaces:**
- Produces: `parseExpense(text: string, now: Date): ParseResult` where
  `ParseResult = { ok: true; amountVnd: number; note: string; date: string /* YYYY-MM-DD, Asia/Ho_Chi_Minh */ ; categoryHint: string | null } | { ok: false; reason: "no_amount" | "empty" }`.

- [ ] **Step 1:** Write failing tests (table-driven) with these exact cases: `"an trua 45k"` → 45000, note `"an trua"`; `"ăn trưa 45k"` same; `"cafe 1tr"` → 1000000; `"mua 2 ao 300k"` → 300000; `"1.5tr xe"` and `"1,5 triệu xe"` → 1500000; `"50.000d phở"` → 50000; `"hom qua cafe 30k"` → date = day before `now`; `"an trua"` → `{ok:false, reason:"no_amount"}`; `""` → `{ok:false, reason:"empty"}`; `now` = 2026-12-09T17:30:00Z → date `2026-12-10` (local midnight boundary).
- [ ] **Step 2:** Run `npx vitest run src/lib/expenses/parse.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement `parseExpense`: strip diacritics for matching, money-suffix tokens (`k`, `tr`, `trieu`, `d`, `đ`) take priority over bare numbers, support `hom nay` / `hom qua` date words. `categoryHint` is the first matching keyword from a small map (an/com/pho→food, cafe→drink, grab/xang→transport).
- [ ] **Step 4:** Run tests; expect all PASS.
- [ ] **Step 5:** Commit `feat: vietnamese expense text parser`.

### Task 3: Expense module (data + UI)

**Files:**
- Create: `src/lib/server/expenses.ts`, `src/routes/expenses/+page.server.ts`, `src/routes/expenses/+page.svelte`
- Test: `src/lib/server/expenses.test.ts`

**Interfaces:**
- Consumes: `getDb`, `OWNER_ID` (Task 1), `parseExpense` (Task 2).
- Produces: `addExpense(db, e: {amountVnd:number; note:string; date:string; categoryId:number|null}): number`, `updateExpense(db, id, patch)`, `deleteExpense(db, id)`, `listExpenses(db, range:{from:string;to:string}): Expense[]`, `spendByCategory(db, range): {categoryId:number|null; totalVnd:number}[]`, `seedDefaultCategories(db)`.

- [ ] **Step 1:** Write failing tests against `:memory:` DB: add then list returns it; `spendByCategory` sums per category; update/delete affect only `OWNER_ID` rows; amounts stay integers.
- [ ] **Step 2:** Run `npx vitest run src/lib/server/expenses.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement the repository functions. Seed default categories (Ăn uống, Cà phê, Di chuyển, Mua sắm, Hóa đơn, Khác).
- [ ] **Step 4:** Build the page: one text input; submit parses, shows a confirm row (amount, category dropdown prefilled from `categoryHint`, date) the user can edit before saving; parse failure shows an inline error and saves nothing. List below with edit/delete.
- [ ] **Step 5:** Run tests; expect PASS. Manually open `/expenses` with `npm run dev` and add `an trua 45k`.
- [ ] **Step 6:** Commit `feat: expenses module`.

### Task 4: Exercise catalog import

**Files:**
- Create: `scripts/import-exercises.ts`, `src/lib/server/exercises.ts`
- Test: `src/lib/server/exercises.test.ts`

**Interfaces:**
- Consumes: `getDb` (Task 1).
- Produces: `importExercises(db, items: RawExercise[]): number` (idempotent upsert by source id, returns count); `searchExercises(db, q: string, limit?: number): Exercise[]` where `Exercise = {id:number; name:string; muscle:string; equipment:string|null; imageUrls:string[]; videoUrl:string|null}`; `setExerciseVideoUrl(db, id, url|null)`.

- [ ] **Step 1:** Write failing tests with 3 inline sample records: import twice yields 3 rows, not 6; `searchExercises(db, "squat")` is case- and accent-insensitive; `setExerciseVideoUrl` round-trips.
- [ ] **Step 2:** Run `npx vitest run src/lib/server/exercises.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement. The script downloads free-exercise-db's `exercises.json` from its GitHub raw URL and calls `importExercises`; image URLs are stored as raw-GitHub URLs (no image files committed). Document `npm run import:exercises`.
- [ ] **Step 4:** Run tests; expect PASS. Run `npm run import:exercises` once and confirm the printed count is ~800.
- [ ] **Step 5:** Commit `feat: exercise catalog import`.

### Task 5: Gym module (plan, sessions, sets, body weight, progress)

**Files:**
- Create: `src/lib/server/gym.ts`, `src/routes/gym/+page.server.ts`, `src/routes/gym/+page.svelte`, `src/routes/gym/session/[id]/+page.svelte` (+ `+page.server.ts`)
- Test: `src/lib/server/gym.test.ts`

**Interfaces:**
- Consumes: `getDb`, `OWNER_ID`, `Exercise` (Tasks 1, 4).
- Produces: `setPlanDay(db, weekday:0|1|2|3|4|5|6, label:string, exerciseIds:number[])`, `getPlanForDay(db, weekday): {label:string; exercises:Exercise[]} | null`, `startSession(db, date:string): number`, `addSet(db, sessionId, exerciseId, weightKg:number, reps:number): number`, `deleteSet(db, setId)`, `getSession(db, id)`, `logBodyWeight(db, date, kg)`, `exerciseHistory(db, exerciseId): {date:string; bestWeightKg:number; totalVolume:number}[]`.

- [ ] **Step 1:** Write failing tests: plan day round-trips; sets belong to a session; `exerciseHistory` returns best weight and volume (weight×reps summed) per date; a session with zero sets is valid; deleting a plan day or hiding an exercise from the plan does not remove logged sets.
- [ ] **Step 2:** Run `npx vitest run src/lib/server/gym.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement the repository functions.
- [ ] **Step 4:** Pages: weekly plan editor with exercise search (shows image and optional video link); session screen to add sets quickly (weight and reps prefilled from last set); simple history per exercise (table is enough).
- [ ] **Step 5:** Run tests; expect PASS. Manually run a session in `npm run dev`.
- [ ] **Step 6:** Commit `feat: gym module`.

### Task 6: Daily summary and home page

**Files:**
- Create: `src/lib/server/summary.ts`, `src/routes/+page.server.ts`, `src/routes/+page.svelte`
- Test: `src/lib/server/summary.test.ts`

**Interfaces:**
- Consumes: `getPlanForDay`, `spendByCategory`, `listExpenses`.
- Produces: `getDailySummary(db, now: Date): { date:string; workout: {label:string; exerciseCount:number} | null; spend: { today:number; week:number; month:number; byCategory:{categoryId:number|null; totalVnd:number}[] } }` (week starts Monday; all in `Asia/Ho_Chi_Minh`).

- [ ] **Step 1:** Write failing tests: empty DB returns `workout:null` and zeros; seeded expenses on today / earlier this week / earlier this month land in the right totals; `now` = 2026-12-09T17:30:00Z is treated as 2026-12-10 local.
- [ ] **Step 2:** Run `npx vitest run src/lib/server/summary.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement `getDailySummary`. Home page shows today's workout card (link to start session), spend today/week/month with category breakdown, and quick-add expense input; empty states in Vietnamese.
- [ ] **Step 4:** Run the whole suite `npx vitest run`; expect PASS. Run `npm run build`; expect success.
- [ ] **Step 5:** Commit `feat: daily summary and home page`.

### Task 7: Docs and private-network guidance

**Files:**
- Modify: `CLAUDE.md` (real build/test/dev/import commands, architecture notes, auth-seam rule), `README.md`

- [ ] **Step 1:** Update `CLAUDE.md` with commands (`npm run dev`, `npm run build`, `npx vitest run`, single test via `npx vitest run <file> -t "<name>"`, `npm run import:exercises`) and the architecture (server-only data access, `owner_id` everywhere, hook seam, `getDailySummary` as the digest entry point).
- [ ] **Step 2:** README: how to run, how to reach the app from a phone on the home network via `HOST=0.0.0.0`, backup = copy `data/app.db`, and a clear warning not to expose it to the public internet until auth exists.
- [ ] **Step 3:** Commit `docs: commands, architecture, network warning`.
