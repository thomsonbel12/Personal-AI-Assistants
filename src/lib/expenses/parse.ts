export type ParseResult =
	| {
			ok: true;
			amountVnd: number;
			note: string;
			date: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh
			categoryHint: string | null;
	  }
	| { ok: false; reason: 'no_amount' | 'empty' };

const TZ = 'Asia/Ho_Chi_Minh';

const CATEGORY_HINTS: Record<string, string[]> = {
	food: ['an', 'com', 'pho', 'bun', 'banh', 'nhau'],
	drink: ['cafe', 'caphe', 'tra', 'bia'],
	transport: ['grab', 'xang', 'taxi', 'xe', 'be']
};

/** Lowercase, strip Vietnamese diacritics, keeping string length 1:1 with the input. */
function fold(s: string): string {
	return [...s.normalize('NFC')]
		.map((c) => (c === 'đ' || c === 'Đ' ? 'd' : c.normalize('NFD')[0].toLowerCase()))
		.join('');
}

function localDate(now: Date): string {
	return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
}

function shiftDays(date: string, delta: number): string {
	const [y, m, d] = date.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

function toNumber(raw: string): number {
	// "50.000" / "1,200,000" are thousands groups; "1.5" / "1,5" are decimals.
	if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) return Number(raw.replace(/[.,]/g, ''));
	return Number(raw.replace(',', '.'));
}

const MULTIPLIER: Record<string, number> = { k: 1000, tr: 1_000_000, trieu: 1_000_000, d: 1 };
const WITH_SUFFIX = /(\d+(?:[.,]\d+)*)\s*(trieu|tr|k|d)(?![a-z])/;
const BARE = /\d+(?:[.,]\d{3})*/;

export function parseExpense(text: string, now: Date): ParseResult {
	if (!text.trim()) return { ok: false, reason: 'empty' };
	const src = text.normalize('NFC');
	const folded = fold(src);

	// amount: a number with a money suffix wins; else a bare number >= 1000
	let amountVnd: number | null = null;
	let span: [number, number] | null = null;
	const m = WITH_SUFFIX.exec(folded);
	if (m) {
		amountVnd = Math.round(toNumber(m[1]) * MULTIPLIER[m[2]]);
		span = [m.index, m.index + m[0].length];
	} else {
		const b = BARE.exec(folded);
		if (b && toNumber(b[0]) >= 1000) {
			amountVnd = toNumber(b[0]);
			span = [b.index, b.index + b[0].length];
		}
	}
	if (amountVnd === null || span === null || amountVnd <= 0) {
		return { ok: false, reason: 'no_amount' };
	}

	// date words
	let date = localDate(now);
	const cuts: [number, number][] = [span];
	const day = /hom (nay|qua)/.exec(folded);
	if (day) {
		if (day[1] === 'qua') date = shiftDays(date, -1);
		cuts.push([day.index, day.index + day[0].length]);
	}

	let note = src;
	for (const [s, e] of cuts.sort((a, b) => b[0] - a[0])) note = note.slice(0, s) + ' ' + note.slice(e);
	note = note.replace(/\s+/g, ' ').trim();

	const tokens = new Set(fold(note).split(/[^a-z0-9]+/));
	const categoryHint =
		Object.entries(CATEGORY_HINTS).find(([, words]) => words.some((w) => tokens.has(w)))?.[0] ??
		null;

	return { ok: true, amountVnd, note, date, categoryHint };
}
