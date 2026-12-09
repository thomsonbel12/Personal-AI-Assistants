import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { appDb } from '#lib/server/db';
import { getExercises, searchExercises, setExerciseVideoUrl } from '#lib/server/exercises';
import { addSet, deleteSet, exerciseHistory, getPlanForDay, getSession, lastSet } from '#lib/server/gym';
import { weekdayOf } from '#lib/dates';

export const load: PageServerLoad = ({ params, url }) => {
	const db = appDb();
	const session = getSession(db, Number(params.id));
	if (!session) error(404, 'Không tìm thấy buổi tập');

	const q = url.searchParams.get('q') ?? '';
	const extra = url.searchParams.getAll('ex').map(Number).filter(Number.isInteger);
	const planned = getPlanForDay(db, weekdayOf(session.date))?.exercises.map((e) => e.id) ?? [];
	const logged = session.sets.map((s) => s.exerciseId);
	const ids = [...new Set([...planned, ...logged, ...extra])];

	return {
		session,
		q,
		results: q ? searchExercises(db, q, 12) : [],
		exercises: getExercises(db, ids).map((e) => ({
			...e,
			last: lastSet(db, e.id),
			history: exerciseHistory(db, e.id).slice(-5)
		}))
	};
};

export const actions: Actions = {
	addSet: async ({ request, params }) => {
		const f = await request.formData();
		try {
			addSet(appDb(), Number(params.id), Number(f.get('exerciseId')), Number(f.get('weightKg')), Number(f.get('reps')));
		} catch {
			return fail(400, { error: 'Mức tạ hoặc số rep không hợp lệ.' });
		}
	},
	deleteSet: async ({ request }) => {
		deleteSet(appDb(), Number((await request.formData()).get('setId')));
	},
	setVideo: async ({ request }) => {
		const f = await request.formData();
		const url = String(f.get('url') ?? '').trim();
		setExerciseVideoUrl(appDb(), Number(f.get('exerciseId')), url || null);
	}
};
