import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { appDb } from '#lib/server/db';
import { searchExercises } from '#lib/server/exercises';
import { getPlanForDay, listBodyWeights, listSessions, logBodyWeight, setPlanDay, startSession } from '#lib/server/gym';
import { localDate } from '#lib/dates';

export const load: PageServerLoad = ({ url }) => {
	const db = appDb();
	const q = url.searchParams.get('q') ?? '';
	const day = Number(url.searchParams.get('day') ?? -1);
	return {
		plan: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ weekday: d, plan: getPlanForDay(db, d) })),
		sessions: listSessions(db, 10),
		weights: listBodyWeights(db, 7),
		day,
		q,
		results: q && day >= 0 ? searchExercises(db, q, 12) : []
	};
};

function planIds(weekday: number): { label: string; ids: number[] } {
	const p = getPlanForDay(appDb(), weekday);
	return { label: p?.label ?? '', ids: p?.exercises.map((e) => e.id) ?? [] };
}

export const actions: Actions = {
	saveLabel: async ({ request }) => {
		const f = await request.formData();
		const weekday = Number(f.get('weekday'));
		setPlanDay(appDb(), weekday, String(f.get('label') ?? ''), planIds(weekday).ids);
	},
	addExercise: async ({ request }) => {
		const f = await request.formData();
		const weekday = Number(f.get('weekday'));
		const id = Number(f.get('exerciseId'));
		const { label, ids } = planIds(weekday);
		if (!ids.includes(id)) setPlanDay(appDb(), weekday, label || 'Buổi tập', [...ids, id]);
	},
	removeExercise: async ({ request }) => {
		const f = await request.formData();
		const weekday = Number(f.get('weekday'));
		const id = Number(f.get('exerciseId'));
		const { label, ids } = planIds(weekday);
		setPlanDay(appDb(), weekday, label, ids.filter((x) => x !== id));
	},
	startSession: () => {
		const id = startSession(appDb(), localDate(new Date()));
		redirect(303, `/gym/session/${id}`);
	},
	logWeight: async ({ request }) => {
		const kg = Number((await request.formData()).get('kg'));
		try {
			logBodyWeight(appDb(), localDate(new Date()), kg);
		} catch {
			return fail(400, { error: 'Cân nặng không hợp lệ.' });
		}
	}
};
