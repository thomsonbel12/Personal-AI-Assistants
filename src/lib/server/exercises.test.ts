import { beforeEach, describe, expect, test } from 'vitest';
import { getDb, type Db } from './db';
import { importExercises, searchExercises, setExerciseVideoUrl, type RawExercise } from './exercises';

const SAMPLE: RawExercise[] = [
	{ id: 'Barbell_Squat', name: 'Barbell Squat', primaryMuscles: ['quadriceps'], equipment: 'barbell', images: ['Barbell_Squat/0.jpg', 'Barbell_Squat/1.jpg'] },
	{ id: 'Bench_Press', name: 'Bench Press', primaryMuscles: ['chest'], equipment: 'barbell', images: [] },
	{ id: 'Sit-Up', name: '3/4 Sit-Up', primaryMuscles: ['abdominals'], equipment: null, images: ['Sit-Up/0.jpg'] }
];

let db: Db;
beforeEach(() => {
	db = getDb(':memory:');
});

describe('exercise catalog', () => {
	test('import is idempotent', () => {
		expect(importExercises(db, SAMPLE)).toBe(3);
		importExercises(db, SAMPLE);
		const n = db.sqlite.prepare('SELECT count(*) AS n FROM exercise').get() as { n: number };
		expect(n.n).toBe(3);
	});

	test('re-import keeps a video url the user set', () => {
		importExercises(db, SAMPLE);
		const id = searchExercises(db, 'squat')[0].id;
		setExerciseVideoUrl(db, id, 'https://youtu.be/abc');
		importExercises(db, SAMPLE);
		expect(searchExercises(db, 'squat')[0].videoUrl).toBe('https://youtu.be/abc');
	});

	test('search is case-insensitive and finds by partial name', () => {
		importExercises(db, SAMPLE);
		expect(searchExercises(db, 'SQUAT').map((e) => e.name)).toEqual(['Barbell Squat']);
		expect(searchExercises(db, 'press').map((e) => e.name)).toEqual(['Bench Press']);
	});

	test('search maps fields and builds absolute image urls', () => {
		importExercises(db, SAMPLE);
		const e = searchExercises(db, 'squat')[0];
		expect(e).toMatchObject({ muscle: 'quadriceps', equipment: 'barbell', videoUrl: null });
		expect(e.imageUrls).toEqual([
			'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/0.jpg',
			'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/1.jpg'
		]);
	});

	test('empty query returns first exercises up to limit; no match returns empty', () => {
		importExercises(db, SAMPLE);
		expect(searchExercises(db, '', 2)).toHaveLength(2);
		expect(searchExercises(db, 'zzzz')).toEqual([]);
	});

	test('video url can be set and cleared', () => {
		importExercises(db, SAMPLE);
		const id = searchExercises(db, 'bench')[0].id;
		setExerciseVideoUrl(db, id, 'https://youtu.be/x');
		expect(searchExercises(db, 'bench')[0].videoUrl).toBe('https://youtu.be/x');
		setExerciseVideoUrl(db, id, null);
		expect(searchExercises(db, 'bench')[0].videoUrl).toBeNull();
	});
});
