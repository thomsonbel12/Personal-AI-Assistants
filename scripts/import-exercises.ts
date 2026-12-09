// Usage: npm run import:exercises  (downloads free-exercise-db, Unlicense, into the local DB)
import { getDb } from '../src/lib/server/db';
import { importExercises, type RawExercise } from '../src/lib/server/exercises';

const URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

const res = await fetch(URL);
if (!res.ok) throw new Error(`Download failed: ${res.status} ${res.statusText}`);
const items = (await res.json()) as RawExercise[];
const n = importExercises(getDb(), items);
console.log(`Imported ${n} exercises into ${process.env.DB_PATH ?? 'data/app.db'}`);
