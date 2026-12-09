import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** Single fixed owner for phase 1. Auth later replaces this in hooks.server.ts. */
export const OWNER_ID = 1;

const owner = () => integer('owner_id').notNull().default(OWNER_ID);

export const expenseCategory = sqliteTable('expense_category', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	name: text('name').notNull(),
	keywords: text('keywords').notNull().default('')
});

export const expense = sqliteTable('expense', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	amountVnd: integer('amount_vnd').notNull(),
	note: text('note').notNull().default(''),
	date: text('date').notNull(), // YYYY-MM-DD, Asia/Ho_Chi_Minh
	categoryId: integer('category_id')
});

export const exercise = sqliteTable('exercise', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	sourceId: text('source_id').notNull(),
	name: text('name').notNull(),
	nameSearch: text('name_search').notNull(),
	muscle: text('muscle').notNull().default(''),
	equipment: text('equipment'),
	imageUrls: text('image_urls').notNull().default('[]'), // JSON string[]
	videoUrl: text('video_url')
});

export const workoutPlanDay = sqliteTable('workout_plan_day', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	weekday: integer('weekday').notNull(), // 0 = Sunday
	label: text('label').notNull(),
	exerciseIds: text('exercise_ids').notNull().default('[]') // JSON number[]
});

export const workoutSession = sqliteTable('workout_session', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	date: text('date').notNull()
});

export const workoutSet = sqliteTable('workout_set', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	sessionId: integer('session_id').notNull(),
	exerciseId: integer('exercise_id').notNull(),
	weightKg: real('weight_kg').notNull(),
	reps: integer('reps').notNull()
});

export const bodyWeight = sqliteTable('body_weight', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	ownerId: owner(),
	date: text('date').notNull(),
	kg: real('kg').notNull()
});
