# Gym + Expense Tracker (phase 1) — Design

Status: draft, awaiting owner approval.

## Intent and why

The owner wants one personal app that will eventually gather everything they follow day to day: email, Facebook notifications, YouTube study videos, messages, gym schedule and spending, with a daily summary. The paid apps that do gym and spending tracking cost money, so the owner wants a free version they control.

This document covers **phase 1 only: gym tracking and expense tracking**. Email, messages, Facebook and YouTube come later, each as its own brainstorm. Phase 1 is also the shared core those later parts will plug into.

## Goals

- Log a gym session fast: pick exercises, record sets (weight x reps), see history and progress.
- Plan a weekly gym schedule and see "today's workout" on the home screen.
- Log an expense by typing one line, e.g. `an trua 45k`, and have it parsed into amount, category, note and date.
- Home screen: today's workout, spending today / this week / this month by category.
- Works on computer and phone browsers (responsive web app, installable as a PWA).
- Zero running cost by default.
- Data kept in one local database file that is easy to back up.

## Non-goals (phase 1)

- Login, accounts, multi-user.
- Email, messages, Facebook, YouTube, daily AI digest.
- Bank sync or reading bank SMS/email.
- Hosting our own exercise videos; scraping commercial gym sites.
- Social features, sharing.

## Anti-goals (a failure even if it technically works)

- Any mandatory paid service or API.
- Personal data leaving the owner's machine without the owner turning it on.
- Choices that make adding auth and public hosting later a rewrite.
- Logging being slower than the owner's current notes/Excel.

## Constraints

- Personal single-user use, no login for now.
- Must run on a computer and be usable from a phone. Default network exposure is local/private only; phone access via home network or a private network tool.
- Repo `Personal-AI-Assistants`; develop on branch `claude/admiring-archimedes-glf6zw`.
- UI language Vietnamese; currency VND (my call, owner to correct).

## Approaches considered

1. **Run two existing apps (openGym for gym, Gullak for spending) and glue a digest on top.** Fastest. Two UIs, two data stores, depends on each exposing usable data; poor fit for adding more sources later.
2. **One app of our own, borrowing ideas from openGym and Gullak. (chosen)** More work than 1, but one database, one UI, and the future sources plug into the same core.
3. **Fork openGym and add expenses.** Free login/Docker/UI scaffolding, but its stack and license are not checked yet and expenses would be bolted on.

Owner moved forward with a single plain web app, which matches approach 2. I recommended 2 because the long-term goal is one hub.

## Decisions made with the owner

- Web app, used on computer and phone.
- No login for now.
- **Design now for public exposure later** (see below).
- Gym modelled on openGym's feature set; expense entry modelled on Gullak (one line of text, parsed).
- Exercise catalog from the free-exercise-db public-domain dataset (images, no videos); optionally a YouTube link per exercise.

## My calls (owner to check)

- Stack: TypeScript, SvelteKit, SQLite (via Drizzle), PWA manifest. Builder may swap if there is a clearly better fit.
- Expense parsing: rule-based parser first (handles Vietnamese shorthand: `45k`, `1tr`, `2 trieu`, `hom qua`), with an **optional** LLM parser, off by default, using a key the owner supplies. This keeps default cost at zero.
- Categories are user-editable with a sensible default set.
- Every edit is correctable: parsed expenses show before/after save and can be edited.

## Designing for public hosting later

The app ships without login, but these seams exist from day one so adding it is a small change, not a rewrite:

- All data access goes through a server-side layer; the browser never touches the database.
- Every table has an `owner_id` column (a single fixed owner now).
- One request hook where an auth check will go; today it always passes.
- Server binds to localhost/private network by default, configurable; documented warning that without auth it must not be put on the public internet.
- Secrets (e.g. optional LLM key) come from environment/config, never from the repo.
- Public hosting itself (auth method, HTTPS, hosting choice) is a separate future task.

## Structure (high level)

- **Core:** database, server API, shared "daily summary" function returning today's workout and spending. The later digest reads this.
- **Gym module:** exercise catalog, weekly plan, session log (sets), body weight, progress views.
- **Expense module:** quick-entry parser, categories, list/edit, summaries.
- **Home:** today view combining both.

## Left to the builder

Table schemas, charting library, repo layout, exact UI, how the exercise dataset is imported, parser rules. Before copying anything from openGym or Gullak, check their licenses; ideas only unless the license allows reuse.

## Open items for the owner

- Confirm Vietnamese UI and VND.
- Confirm the optional-LLM-off-by-default approach.
