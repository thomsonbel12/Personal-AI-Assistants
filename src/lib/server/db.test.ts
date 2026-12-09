import { describe, expect, test } from 'vitest';
import { getDb } from './db';

const TABLES = [
	'expense_category',
	'expense',
	'exercise',
	'workout_plan_day',
	'workout_session',
	'workout_set',
	'body_weight'
];

describe('getDb', () => {
	test('creates all tables with owner_id', () => {
		const { sqlite } = getDb(':memory:');
		for (const t of TABLES) {
			const cols = sqlite.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[];
			expect(cols.length, `table ${t} exists`).toBeGreaterThan(0);
			expect(cols.map((c) => c.name), `table ${t} has owner_id`).toContain('owner_id');
		}
	});
});
