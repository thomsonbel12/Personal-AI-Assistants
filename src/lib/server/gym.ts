import type { Db } from './db';
import { getExercises, type Exercise } from './exercises';
import { OWNER_ID } from './schema';

export type PlanDay = { label: string; exercises: Exercise[] };
export type SetRow = { id: number; exerciseId: number; weightKg: number; reps: number };

export function setPlanDay(db: Db, weekday: number, label: string, exerciseIds: number[]): void {
	if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) throw new Error(`Invalid weekday: ${weekday}`);
	db.sqlite
		.prepare(
			`INSERT INTO workout_plan_day (owner_id, weekday, label, exercise_ids) VALUES (?, ?, ?, ?)
			 ON CONFLICT(owner_id, weekday) DO UPDATE SET label = excluded.label, exercise_ids = excluded.exercise_ids`
		)
		.run(OWNER_ID, weekday, label, JSON.stringify(exerciseIds));
}

export function deletePlanDay(db: Db, weekday: number): void {
	db.sqlite.prepare('DELETE FROM workout_plan_day WHERE owner_id = ? AND weekday = ?').run(OWNER_ID, weekday);
}

export function getPlanForDay(db: Db, weekday: number): PlanDay | null {
	const row = db.sqlite
		.prepare('SELECT label, exercise_ids FROM workout_plan_day WHERE owner_id = ? AND weekday = ?')
		.get(OWNER_ID, weekday) as { label: string; exercise_ids: string } | undefined;
	if (!row) return null;
	return { label: row.label, exercises: getExercises(db, JSON.parse(row.exercise_ids) as number[]) };
}

export function startSession(db: Db, date: string): number {
	return Number(
		db.sqlite.prepare('INSERT INTO workout_session (owner_id, date) VALUES (?, ?)').run(OWNER_ID, date)
			.lastInsertRowid
	);
}

export function getSession(db: Db, id: number): { id: number; date: string; sets: SetRow[] } | null {
	const s = db.sqlite
		.prepare('SELECT id, date FROM workout_session WHERE id = ? AND owner_id = ?')
		.get(id, OWNER_ID) as { id: number; date: string } | undefined;
	if (!s) return null;
	const sets = db.sqlite
		.prepare(
			`SELECT id, exercise_id AS exerciseId, weight_kg AS weightKg, reps FROM workout_set
			 WHERE session_id = ? AND owner_id = ? ORDER BY id`
		)
		.all(id, OWNER_ID) as SetRow[];
	return { ...s, sets };
}

export function listSessions(db: Db, limit: number): { id: number; date: string; setCount: number }[] {
	return db.sqlite
		.prepare(
			`SELECT s.id, s.date, count(t.id) AS setCount FROM workout_session s
			 LEFT JOIN workout_set t ON t.session_id = s.id AND t.owner_id = s.owner_id
			 WHERE s.owner_id = ? GROUP BY s.id ORDER BY s.date DESC, s.id DESC LIMIT ?`
		)
		.all(OWNER_ID, limit) as { id: number; date: string; setCount: number }[];
}

export function addSet(db: Db, sessionId: number, exerciseId: number, weightKg: number, reps: number): number {
	if (!Number.isFinite(weightKg) || weightKg < 0) throw new Error(`Invalid weight: ${weightKg}`);
	if (!Number.isInteger(reps) || reps < 1) throw new Error(`Invalid reps: ${reps}`);
	if (!getSession(db, sessionId)) throw new Error(`Unknown session: ${sessionId}`);
	return Number(
		db.sqlite
			.prepare('INSERT INTO workout_set (owner_id, session_id, exercise_id, weight_kg, reps) VALUES (?, ?, ?, ?, ?)')
			.run(OWNER_ID, sessionId, exerciseId, weightKg, reps).lastInsertRowid
	);
}

export function deleteSet(db: Db, setId: number): void {
	db.sqlite.prepare('DELETE FROM workout_set WHERE id = ? AND owner_id = ?').run(setId, OWNER_ID);
}

export function lastSet(db: Db, exerciseId: number): { weightKg: number; reps: number } | null {
	return (
		(db.sqlite
			.prepare(
				`SELECT weight_kg AS weightKg, reps FROM workout_set
				 WHERE owner_id = ? AND exercise_id = ? ORDER BY id DESC LIMIT 1`
			)
			.get(OWNER_ID, exerciseId) as { weightKg: number; reps: number } | undefined) ?? null
	);
}

export function exerciseHistory(
	db: Db,
	exerciseId: number
): { date: string; bestWeightKg: number; totalVolume: number }[] {
	return db.sqlite
		.prepare(
			`SELECT s.date AS date, max(t.weight_kg) AS bestWeightKg, sum(t.weight_kg * t.reps) AS totalVolume
			 FROM workout_set t JOIN workout_session s ON s.id = t.session_id AND s.owner_id = t.owner_id
			 WHERE t.owner_id = ? AND t.exercise_id = ? GROUP BY s.date ORDER BY s.date`
		)
		.all(OWNER_ID, exerciseId) as { date: string; bestWeightKg: number; totalVolume: number }[];
}

export function logBodyWeight(db: Db, date: string, kg: number): void {
	if (!Number.isFinite(kg) || kg <= 0) throw new Error(`Invalid weight: ${kg}`);
	db.sqlite.transaction(() => {
		const r = db.sqlite.prepare('UPDATE body_weight SET kg = ? WHERE owner_id = ? AND date = ?').run(kg, OWNER_ID, date);
		if (r.changes === 0) db.sqlite.prepare('INSERT INTO body_weight (owner_id, date, kg) VALUES (?, ?, ?)').run(OWNER_ID, date, kg);
	})();
}

export function listBodyWeights(db: Db, limit: number): { date: string; kg: number }[] {
	return db.sqlite
		.prepare('SELECT date, kg FROM body_weight WHERE owner_id = ? ORDER BY date DESC LIMIT ?')
		.all(OWNER_ID, limit) as { date: string; kg: number }[];
}
