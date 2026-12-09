import { beforeEach, describe, expect, test } from 'vitest';
import { getDb, type Db } from './db';
import { addExpense, findCategoryIdByHint, seedDefaultCategories } from './expenses';
import { importExercises, searchExercises } from './exercises';
import { setPlanDay } from './gym';
import { getDailySummary } from './summary';

let db: Db;
beforeEach(() => {
	db = getDb(':memory:');
});

const spend = (amountVnd: number, date: string, categoryId: number | null = null) =>
	addExpense(db, { amountVnd, note: '', date, categoryId });

describe('getDailySummary', () => {
	test('empty database returns no workout and zero spend', () => {
		expect(getDailySummary(db, new Date('2026-12-09T05:00:00Z'))).toEqual({
			date: '2026-12-09',
			workout: null,
			spend: { today: 0, week: 0, month: 0, byCategory: [] }
		});
	});

	test('00:30 local on the 10th is treated as the 10th, not the 9th', () => {
		expect(getDailySummary(db, new Date('2026-12-09T17:30:00Z')).date).toBe('2026-12-10');
	});

	test('spend totals land in today / week (Mon-Sun) / month', () => {
		seedDefaultCategories(db);
		const food = findCategoryIdByHint(db, 'food');
		// "now" is Thursday 2026-12-10 local
		spend(1000, '2026-12-10', food); // today
		spend(2000, '2026-12-07'); // Monday this week
		spend(4000, '2026-12-02'); // earlier this month
		spend(16000, '2026-12-06'); // Sunday: previous week, same month
		spend(8000, '2026-11-30'); // previous month
		const s = getDailySummary(db, new Date('2026-12-09T17:30:00Z')).spend;
		expect(s.today).toBe(1000);
		expect(s.week).toBe(3000);
		expect(s.month).toBe(23000);
		expect(s.byCategory).toContainEqual({ categoryId: food, totalVnd: 1000 });
		expect(s.byCategory).toContainEqual({ categoryId: null, totalVnd: 22000 });
	});

	test('workout comes from the plan for the local weekday', () => {
		importExercises(db, [
			{ id: 'a', name: 'Shoulder Press', primaryMuscles: ['shoulders'], equipment: null, images: [] },
			{ id: 'b', name: 'Lateral Raise', primaryMuscles: ['shoulders'], equipment: null, images: [] }
		]);
		const ids = [searchExercises(db, 'press')[0].id, searchExercises(db, 'raise')[0].id];
		setPlanDay(db, 4, 'Vai', ids); // Thursday
		const now = new Date('2026-12-09T17:30:00Z'); // Thursday local
		expect(getDailySummary(db, now).workout).toEqual({ label: 'Vai', exerciseCount: 2 });
		expect(getDailySummary(db, new Date('2026-12-09T05:00:00Z')).workout).toBeNull(); // Wednesday
	});
});
