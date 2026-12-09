import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as schema from './schema';

// Kept in sync by hand with schema.ts (single-user app, no migration tool).
const DDL = `
CREATE TABLE IF NOT EXISTS expense_category (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL, keywords TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS expense (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  amount_vnd INTEGER NOT NULL, note TEXT NOT NULL DEFAULT '', date TEXT NOT NULL,
  category_id INTEGER);
CREATE INDEX IF NOT EXISTS expense_date ON expense(owner_id, date);
CREATE TABLE IF NOT EXISTS exercise (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  source_id TEXT NOT NULL, name TEXT NOT NULL, name_search TEXT NOT NULL,
  muscle TEXT NOT NULL DEFAULT '', equipment TEXT,
  image_urls TEXT NOT NULL DEFAULT '[]', video_url TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS exercise_source ON exercise(owner_id, source_id);
CREATE TABLE IF NOT EXISTS workout_plan_day (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  weekday INTEGER NOT NULL, label TEXT NOT NULL, exercise_ids TEXT NOT NULL DEFAULT '[]');
CREATE UNIQUE INDEX IF NOT EXISTS plan_weekday ON workout_plan_day(owner_id, weekday);
CREATE TABLE IF NOT EXISTS workout_session (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  date TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS workout_set (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  session_id INTEGER NOT NULL, exercise_id INTEGER NOT NULL,
  weight_kg REAL NOT NULL, reps INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS body_weight (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL DEFAULT 1,
  date TEXT NOT NULL, kg REAL NOT NULL);
`;

export type Db = ReturnType<typeof getDb>;

export function getDb(path: string = process.env.DB_PATH ?? 'data/app.db') {
	if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
	const sqlite = new Database(path);
	sqlite.pragma('journal_mode = WAL');
	sqlite.exec(DDL);
	return { sqlite, orm: drizzle(sqlite, { schema }) };
}

let shared: Db | undefined;
/** App-wide singleton used by routes. Tests call getDb(':memory:') directly. */
export function appDb(): Db {
	return (shared ??= getDb());
}
