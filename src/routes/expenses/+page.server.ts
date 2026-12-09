import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { appDb } from '#lib/server/db';
import {
	addExpense,
	deleteExpense,
	findCategoryIdByHint,
	listCategories,
	listExpenses,
	seedDefaultCategories,
	updateExpense
} from '#lib/server/expenses';
import { parseExpense } from '#lib/expenses/parse';
import { localDate, monthRange } from '#lib/dates';

export const load: PageServerLoad = () => {
	const db = appDb();
	seedDefaultCategories(db);
	const range = monthRange(localDate(new Date()));
	return { categories: listCategories(db), expenses: listExpenses(db, range) };
};

export const actions: Actions = {
	// Step 1: parse the typed line and show a preview the user can correct.
	parse: async ({ request }) => {
		const text = String((await request.formData()).get('text') ?? '');
		const r = parseExpense(text, new Date());
		if (!r.ok) {
			const message = r.reason === 'empty' ? 'Hãy nhập nội dung chi tiêu.' : 'Không thấy số tiền. Ví dụ: ăn trưa 45k';
			return fail(400, { text, error: message });
		}
		seedDefaultCategories(appDb());
		const categoryId = findCategoryIdByHint(appDb(), r.categoryHint);
		return { text, preview: { amountVnd: r.amountVnd, note: r.note, date: r.date, categoryId } };
	},
	// Step 2: save the (possibly edited) preview.
	save: async ({ request }) => {
		const f = await request.formData();
		const amountVnd = Number(f.get('amountVnd'));
		const cat = String(f.get('categoryId') ?? '');
		try {
			addExpense(appDb(), {
				amountVnd,
				note: String(f.get('note') ?? ''),
				date: String(f.get('date') ?? localDate(new Date())),
				categoryId: cat ? Number(cat) : null
			});
		} catch {
			return fail(400, { error: 'Số tiền không hợp lệ.' });
		}
		return { saved: true };
	},
	update: async ({ request }) => {
		const f = await request.formData();
		const cat = String(f.get('categoryId') ?? '');
		try {
			updateExpense(appDb(), Number(f.get('id')), {
				amountVnd: Number(f.get('amountVnd')),
				note: String(f.get('note') ?? ''),
				categoryId: cat ? Number(cat) : null
			});
		} catch {
			return fail(400, { error: 'Số tiền không hợp lệ.' });
		}
		return { saved: true };
	},
	delete: async ({ request }) => {
		deleteExpense(appDb(), Number((await request.formData()).get('id')));
		return { saved: true };
	}
};
