import type { PageServerLoad } from './$types';
import { appDb } from '#lib/server/db';
import { listCategories, seedDefaultCategories } from '#lib/server/expenses';
import { getDailySummary } from '#lib/server/summary';
import { WEEKDAY_NAMES, weekdayOf } from '#lib/dates';

export const load: PageServerLoad = () => {
	const db = appDb();
	seedDefaultCategories(db);
	const summary = getDailySummary(db, new Date());
	return {
		summary,
		weekdayName: WEEKDAY_NAMES[weekdayOf(summary.date)],
		categories: listCategories(db)
	};
};
