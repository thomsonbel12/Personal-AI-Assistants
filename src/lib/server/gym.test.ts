import { beforeEach, describe, expect, test } from 'vitest';
import { getDb, type Db } from './db';
import { importExercises, searchExercises } from './exercises';
import {
	addSet,
	deletePlanDay,
	deleteSet,
	exerciseHistory,
	getPlanForDay,
	getSession,
	lastSet,
	listBodyWeights,
	listSessions,
	logBodyWeight,
	setPlanDay,
	startSession
} from './gym';

let db: Db;
let squat: number;
let bench: number;
beforeEach(() => {
	db = getDb(':memory:');
	importExercises(db, [
		{ id: 'sq', name: 'Squat', primaryMuscles: ['quadriceps'], equipment: null, images: [] },
		{ id: 'bp', name: 'Bench Press', primaryMuscles: ['chest'], equipment: null, images: [] }
	]);
	squat = searchExercises(db, 'squat')[0].id;
	bench = searchExercises(db, 'bench')[0].id;
});

describe('plan', () => {
	test('plan day round-trips with exercises in order', () => {
		setPlanDay(db, 1, 'Chân', [squat, bench]);
		const plan = getPlanForDay(db, 1)!;
		expect(plan.label).toBe('Chân');
		expect(plan.exercises.map((e) => e.name)).toEqual(['Squat', 'Bench Press']);
		expect(getPlanForDay(db, 2)).toBeNull();
	});

	test('setPlanDay replaces the existing day', () => {
		setPlanDay(db, 1, 'Chân', [squat]);
		setPlanDay(db, 1, 'Ngực', [bench]);
		expect(getPlanForDay(db, 1)).toMatchObject({ label: 'Ngực' });
		expect(getPlanForDay(db, 1)!.exercises).toHaveLength(1);
	});

	test('rejects weekday outside 0-6', () => {
		expect(() => setPlanDay(db, 7, 'x', [])).toThrow();
	});
});

describe('sessions and sets', () => {
	test('sets belong to a session and can be deleted', () => {
		const s = startSession(db, '2026-12-09');
		const a = addSet(db, s, squat, 100, 5);
		addSet(db, s, squat, 100, 5);
		expect(getSession(db, s)!.sets).toHaveLength(2);
		deleteSet(db, a);
		expect(getSession(db, s)!.sets).toHaveLength(1);
	});

	test('a session with zero sets is valid', () => {
		const s = startSession(db, '2026-12-09');
		expect(getSession(db, s)).toEqual({ id: s, date: '2026-12-09', sets: [] });
	});

	test('addSet validates input and session', () => {
		const s = startSession(db, '2026-12-09');
		expect(() => addSet(db, 999, squat, 100, 5)).toThrow();
		expect(() => addSet(db, s, squat, -1, 5)).toThrow();
		expect(() => addSet(db, s, squat, 100, 0)).toThrow();
		expect(() => addSet(db, s, squat, 100, 2.5)).toThrow();
		expect(() => addSet(db, s, squat, 0, 10)).not.toThrow(); // bodyweight
	});

	test('lastSet returns the most recent set of an exercise', () => {
		expect(lastSet(db, squat)).toBeNull();
		const s1 = startSession(db, '2026-12-01');
		addSet(db, s1, squat, 80, 8);
		const s2 = startSession(db, '2026-12-08');
		addSet(db, s2, squat, 100, 5);
		expect(lastSet(db, squat)).toEqual({ weightKg: 100, reps: 5 });
	});

	test('listSessions is newest first with set counts', () => {
		const a = startSession(db, '2026-12-01');
		const b = startSession(db, '2026-12-08');
		addSet(db, b, squat, 100, 5);
		expect(listSessions(db, 10)).toEqual([
			{ id: b, date: '2026-12-08', setCount: 1 },
			{ id: a, date: '2026-12-01', setCount: 0 }
		]);
	});
});

describe('history and history safety', () => {
	test('exerciseHistory gives best weight and volume per date', () => {
		const s1 = startSession(db, '2026-12-01');
		addSet(db, s1, squat, 80, 10);
		addSet(db, s1, squat, 90, 5);
		const s2 = startSession(db, '2026-12-08');
		addSet(db, s2, squat, 100, 5);
		addSet(db, s2, bench, 60, 10);
		expect(exerciseHistory(db, squat)).toEqual([
			{ date: '2026-12-01', bestWeightKg: 90, totalVolume: 1250 },
			{ date: '2026-12-08', bestWeightKg: 100, totalVolume: 500 }
		]);
	});

	test('removing a plan day or catalog entry never removes logged sets', () => {
		setPlanDay(db, 1, 'Chân', [squat]);
		const s = startSession(db, '2026-12-09');
		addSet(db, s, squat, 100, 5);
		deletePlanDay(db, 1);
		expect(getPlanForDay(db, 1)).toBeNull();
		db.sqlite.prepare('DELETE FROM exercise WHERE id = ?').run(squat);
		expect(getSession(db, s)!.sets).toHaveLength(1);
		expect(exerciseHistory(db, squat)).toHaveLength(1);
	});

	test('plan ignores exercises that no longer exist', () => {
		setPlanDay(db, 1, 'Chân', [squat, bench]);
		db.sqlite.prepare('DELETE FROM exercise WHERE id = ?').run(squat);
		expect(getPlanForDay(db, 1)!.exercises.map((e) => e.name)).toEqual(['Bench Press']);
	});
});

describe('body weight', () => {
	test('logs one entry per date, latest value wins', () => {
		logBodyWeight(db, '2026-12-08', 70);
		logBodyWeight(db, '2026-12-09', 69.5);
		logBodyWeight(db, '2026-12-09', 69.8);
		expect(listBodyWeights(db, 10)).toEqual([
			{ date: '2026-12-09', kg: 69.8 },
			{ date: '2026-12-08', kg: 70 }
		]);
		expect(() => logBodyWeight(db, '2026-12-09', 0)).toThrow();
	});
});
