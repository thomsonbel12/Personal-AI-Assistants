import type { Db } from './db';
import { listExpenses, spendByCategory } from './expenses';
import { getPlanForDay } from './gym';
import { localDate, monthRange, shiftDays, weekdayOf } from '../dates';

export type DailySummary = {
	date: string;
	workout: { label: string; exerciseCount: number } | null;
	spend: {
		today: number;
		week: number;
		month: number;
		/** Breakdown for the current month. */
		byCategory: { categoryId: number | null; totalVnd: number }[];
	};
};

const sum = (rows: { amountVnd: number }[]) => rows.reduce((t, r) => t + r.amountVnd, 0);

/** Entry point for the home page and the future daily digest. Week runs Monday-Sunday. */
export function getDailySummary(db: Db, now: Date): DailySummary {
	const date = localDate(now);
	const weekFrom = shiftDays(date, -((weekdayOf(date) + 6) % 7));
	const month = monthRange(date);
	const plan = getPlanForDay(db, weekdayOf(date));

	return {
		date,
		workout: plan ? { label: plan.label, exerciseCount: plan.exercises.length } : null,
		spend: {
			today: sum(listExpenses(db, { from: date, to: date })),
			week: sum(listExpenses(db, { from: weekFrom, to: shiftDays(weekFrom, 6) })),
			month: sum(listExpenses(db, month)),
			byCategory: spendByCategory(db, month)
		}
	};
}
