import { beforeEach, describe, expect, test } from 'vitest';
import { getDb, type Db } from './db';
import {
	addExpense,
	deleteExpense,
	findCategoryIdByHint,
	listCategories,
	listExpenses,
	seedDefaultCategories,
	spendByCategory,
	updateExpense
} from './expenses';

let db: Db;
beforeEach(() => {
	db = getDb(':memory:');
	seedDefaultCategories(db);
});

const range = { from: '2026-12-01', to: '2026-12-31' };

describe('expenses', () => {
	test('add then list returns the expense', () => {
		const id = addExpense(db, { amountVnd: 45000, note: 'an trua', date: '2026-12-09', categoryId: null });
		expect(listExpenses(db, range)).toEqual([
			{ id, amountVnd: 45000, note: 'an trua', date: '2026-12-09', categoryId: null }
		]);
	});

	test('rejects non-integer or non-positive amounts', () => {
		const e = { note: '', date: '2026-12-09', categoryId: null };
		expect(() => addExpense(db, { ...e, amountVnd: 10.5 })).toThrow();
		expect(() => addExpense(db, { ...e, amountVnd: 0 })).toThrow();
	});

	test('list is limited to the date range, newest first', () => {
		addExpense(db, { amountVnd: 1000, note: 'old', date: '2026-11-30', categoryId: null });
		addExpense(db, { amountVnd: 2000, note: 'a', date: '2026-12-02', categoryId: null });
		addExpense(db, { amountVnd: 3000, note: 'b', date: '2026-12-05', categoryId: null });
		expect(listExpenses(db, range).map((e) => e.note)).toEqual(['b', 'a']);
	});

	test('spendByCategory sums per category', () => {
		const food = findCategoryIdByHint(db, 'food')!;
		addExpense(db, { amountVnd: 45000, note: '', date: '2026-12-09', categoryId: food });
		addExpense(db, { amountVnd: 30000, note: '', date: '2026-12-09', categoryId: food });
		addExpense(db, { amountVnd: 99000, note: '', date: '2026-12-09', categoryId: null });
		const rows = spendByCategory(db, range);
		expect(rows).toContainEqual({ categoryId: food, totalVnd: 75000 });
		expect(rows).toContainEqual({ categoryId: null, totalVnd: 99000 });
	});

	test('update changes only the given fields', () => {
		const id = addExpense(db, { amountVnd: 45000, note: 'x', date: '2026-12-09', categoryId: null });
		updateExpense(db, id, { amountVnd: 50000 });
		expect(listExpenses(db, range)[0]).toMatchObject({ amountVnd: 50000, note: 'x' });
	});

	test('update and delete never touch rows of another owner', () => {
		db.sqlite
			.prepare("INSERT INTO expense (owner_id, amount_vnd, note, date) VALUES (2, 777, 'other', '2026-12-09')")
			.run();
		const otherId = (db.sqlite.prepare('SELECT id FROM expense WHERE owner_id = 2').get() as { id: number }).id;
		updateExpense(db, otherId, { amountVnd: 1 });
		deleteExpense(db, otherId);
		const row = db.sqlite.prepare('SELECT amount_vnd FROM expense WHERE id = ?').get(otherId) as {
			amount_vnd: number;
		};
		expect(row.amount_vnd).toBe(777);
	});

	test('delete removes the expense', () => {
		const id = addExpense(db, { amountVnd: 1000, note: '', date: '2026-12-09', categoryId: null });
		deleteExpense(db, id);
		expect(listExpenses(db, range)).toEqual([]);
	});

	test('seedDefaultCategories is idempotent and maps hints', () => {
		seedDefaultCategories(db);
		const names = listCategories(db).map((c) => c.name);
		expect(names).toEqual(['Ăn uống', 'Cà phê', 'Di chuyển', 'Mua sắm', 'Hóa đơn', 'Khác']);
		expect(findCategoryIdByHint(db, 'drink')).toBe(listCategories(db)[1].id);
		expect(findCategoryIdByHint(db, null)).toBeNull();
		expect(findCategoryIdByHint(db, 'nonsense')).toBeNull();
	});
});
