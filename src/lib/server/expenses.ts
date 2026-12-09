import { and, asc, desc, eq, gte, lte, sql } from 'drizzle-orm';
import type { Db } from './db';
import { expense, expenseCategory, OWNER_ID } from './schema';

export type Expense = {
	id: number;
	amountVnd: number;
	note: string;
	date: string;
	categoryId: number | null;
};
export type NewExpense = Omit<Expense, 'id'>;
export type DateRange = { from: string; to: string };

// `keywords` stores the parser's categoryHint key.
const DEFAULT_CATEGORIES: { name: string; hint: string }[] = [
	{ name: 'Ăn uống', hint: 'food' },
	{ name: 'Cà phê', hint: 'drink' },
	{ name: 'Di chuyển', hint: 'transport' },
	{ name: 'Mua sắm', hint: '' },
	{ name: 'Hóa đơn', hint: '' },
	{ name: 'Khác', hint: '' }
];

function assertAmount(n: number) {
	if (!Number.isInteger(n) || n <= 0) throw new Error(`Invalid amount: ${n}`);
}

export function seedDefaultCategories(db: Db): void {
	const existing = db.orm
		.select({ n: sql<number>`count(*)` })
		.from(expenseCategory)
		.where(eq(expenseCategory.ownerId, OWNER_ID))
		.get();
	if (existing && existing.n > 0) return;
	db.orm
		.insert(expenseCategory)
		.values(DEFAULT_CATEGORIES.map((c) => ({ ownerId: OWNER_ID, name: c.name, keywords: c.hint })))
		.run();
}

export function listCategories(db: Db): { id: number; name: string }[] {
	return db.orm
		.select({ id: expenseCategory.id, name: expenseCategory.name })
		.from(expenseCategory)
		.where(eq(expenseCategory.ownerId, OWNER_ID))
		.orderBy(asc(expenseCategory.id))
		.all();
}

export function findCategoryIdByHint(db: Db, hint: string | null): number | null {
	if (!hint) return null;
	const row = db.orm
		.select({ id: expenseCategory.id })
		.from(expenseCategory)
		.where(and(eq(expenseCategory.ownerId, OWNER_ID), eq(expenseCategory.keywords, hint)))
		.get();
	return row?.id ?? null;
}

export function addExpense(db: Db, e: NewExpense): number {
	assertAmount(e.amountVnd);
	return db.orm.insert(expense).values({ ...e, ownerId: OWNER_ID }).returning({ id: expense.id }).get().id;
}

export function updateExpense(db: Db, id: number, patch: Partial<NewExpense>): void {
	if (patch.amountVnd !== undefined) assertAmount(patch.amountVnd);
	if (Object.keys(patch).length === 0) return;
	db.orm
		.update(expense)
		.set(patch)
		.where(and(eq(expense.id, id), eq(expense.ownerId, OWNER_ID)))
		.run();
}

export function deleteExpense(db: Db, id: number): void {
	db.orm.delete(expense).where(and(eq(expense.id, id), eq(expense.ownerId, OWNER_ID))).run();
}

export function listExpenses(db: Db, range: DateRange): Expense[] {
	return db.orm
		.select({
			id: expense.id,
			amountVnd: expense.amountVnd,
			note: expense.note,
			date: expense.date,
			categoryId: expense.categoryId
		})
		.from(expense)
		.where(and(eq(expense.ownerId, OWNER_ID), gte(expense.date, range.from), lte(expense.date, range.to)))
		.orderBy(desc(expense.date), desc(expense.id))
		.all();
}

export function spendByCategory(
	db: Db,
	range: DateRange
): { categoryId: number | null; totalVnd: number }[] {
	return db.orm
		.select({ categoryId: expense.categoryId, totalVnd: sql<number>`sum(${expense.amountVnd})` })
		.from(expense)
		.where(and(eq(expense.ownerId, OWNER_ID), gte(expense.date, range.from), lte(expense.date, range.to)))
		.groupBy(expense.categoryId)
		.all();
}
