import type { Db } from './db';
import { OWNER_ID } from './schema';
import { fold } from '../text';

const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

/** Subset of a free-exercise-db record that we use. */
export type RawExercise = {
	id: string;
	name: string;
	primaryMuscles: string[];
	equipment: string | null;
	images: string[];
};

export type Exercise = {
	id: number;
	name: string;
	muscle: string;
	equipment: string | null;
	imageUrls: string[];
	videoUrl: string | null;
};

/** Idempotent upsert keyed by source id; keeps any user-set video_url. Returns number of items processed. */
export function importExercises(db: Db, items: RawExercise[]): number {
	const upsert = db.sqlite.prepare(`
		INSERT INTO exercise (owner_id, source_id, name, name_search, muscle, equipment, image_urls)
		VALUES (@owner, @sourceId, @name, @nameSearch, @muscle, @equipment, @imageUrls)
		ON CONFLICT(owner_id, source_id) DO UPDATE SET
			name = excluded.name, name_search = excluded.name_search, muscle = excluded.muscle,
			equipment = excluded.equipment, image_urls = excluded.image_urls`);
	db.sqlite.transaction(() => {
		for (const e of items) {
			upsert.run({
				owner: OWNER_ID,
				sourceId: e.id,
				name: e.name,
				nameSearch: fold(e.name),
				muscle: e.primaryMuscles[0] ?? '',
				equipment: e.equipment,
				imageUrls: JSON.stringify(e.images.map((p) => IMAGE_BASE + p))
			});
		}
	})();
	return items.length;
}

type Row = {
	id: number;
	name: string;
	muscle: string;
	equipment: string | null;
	image_urls: string;
	video_url: string | null;
};

export function toExercise(r: Row): Exercise {
	return {
		id: r.id,
		name: r.name,
		muscle: r.muscle,
		equipment: r.equipment,
		imageUrls: JSON.parse(r.image_urls) as string[],
		videoUrl: r.video_url
	};
}

export function searchExercises(db: Db, q: string, limit = 30): Exercise[] {
	const like = '%' + fold(q.trim()).replace(/[\\%_]/g, (c) => '\\' + c) + '%';
	const rows = db.sqlite
		.prepare(
			`SELECT id, name, muscle, equipment, image_urls, video_url FROM exercise
			 WHERE owner_id = ? AND name_search LIKE ? ESCAPE '\\' ORDER BY name LIMIT ?`
		)
		.all(OWNER_ID, like, limit) as Row[];
	return rows.map(toExercise);
}

export function getExercises(db: Db, ids: number[]): Exercise[] {
	if (ids.length === 0) return [];
	const rows = db.sqlite
		.prepare(
			`SELECT id, name, muscle, equipment, image_urls, video_url FROM exercise
			 WHERE owner_id = ? AND id IN (${ids.map(() => '?').join(',')})`
		)
		.all(OWNER_ID, ...ids) as Row[];
	const byId = new Map(rows.map((r) => [r.id, toExercise(r)]));
	return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
}

export function setExerciseVideoUrl(db: Db, id: number, url: string | null): void {
	db.sqlite.prepare('UPDATE exercise SET video_url = ? WHERE id = ? AND owner_id = ?').run(url, id, OWNER_ID);
}
