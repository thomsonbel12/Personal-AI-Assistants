import type { PageServerLoad } from './$types';
import { appDb } from '#lib/server/db';
import { listCategories, seedDefaultCategories } from '#lib/server/expenses';
import { getPlanForDay, listBodyWeights, listSessions } from '#lib/server/gym';
import { getDailySummary } from '#lib/server/summary';
import { shiftDays, weekdayOf } from '#lib/dates';

const DAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const load: PageServerLoad = () => {
	const db = appDb();
	seedDefaultCategories(db);
	const summary = getDailySummary(db, new Date());
	const monday = shiftDays(summary.date, -((weekdayOf(summary.date) + 6) % 7));
	const done = new Set(listSessions(db, 50).map((s) => s.date));
	const week = [0, 1, 2, 3, 4, 5, 6].map((i) => {
		const date = shiftDays(monday, i);
		const wd = weekdayOf(date);
		return {
			date,
			label: DAY_LABELS[wd],
			dayOfMonth: Number(date.slice(8)),
			today: date === summary.date,
			planned: getPlanForDay(db, wd) !== null,
			done: done.has(date)
		};
	});
	return {
		summary,
		week,
		categories: listCategories(db),
		weight: listBodyWeights(db, 1)[0] ?? null
	};
};
