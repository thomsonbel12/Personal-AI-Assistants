import { describe, expect, test } from 'vitest';
import { parseExpense } from './parse';

const NOW = new Date('2026-12-09T05:00:00Z'); // 12:00 on 2026-12-09 in Ho Chi Minh

describe('parseExpense', () => {
	test.each([
		['an trua 45k', 45000, 'an trua'],
		['ăn trưa 45k', 45000, 'ăn trưa'],
		['cafe 1tr', 1_000_000, 'cafe'],
		['mua 2 ao 300k', 300000, 'mua 2 ao'],
		['1.5tr xe', 1_500_000, 'xe'],
		['1,5 triệu xe', 1_500_000, 'xe'],
		['50.000d phở', 50000, 'phở'],
		['2 trieu tien nha', 2_000_000, 'tien nha'],
		['1tr2 xe', 1_200_000, 'xe'],
		['1tr25 xe', 1_250_000, 'xe'],
		['2k5 keo', 2500, 'keo'],
		['cafe 45k5', 45500, 'cafe']
	])('%s -> %i', (text, amount, note) => {
		const r = parseExpense(text, NOW);
		expect(r).toMatchObject({ ok: true, amountVnd: amount, note });
	});

	test('defaults date to today in Ho Chi Minh', () => {
		expect(parseExpense('cafe 30k', NOW)).toMatchObject({ date: '2026-12-09' });
	});

	test('hom qua moves date back one day', () => {
		expect(parseExpense('hom qua cafe 30k', NOW)).toMatchObject({
			date: '2026-12-08',
			note: 'cafe'
		});
	});

	test('00:30 local belongs to the new local day, not UTC day', () => {
		const late = new Date('2026-12-09T17:30:00Z');
		expect(parseExpense('cafe 30k', late)).toMatchObject({ date: '2026-12-10' });
	});

	test('category hint from keywords', () => {
		expect(parseExpense('cafe 30k', NOW)).toMatchObject({ categoryHint: 'drink' });
		expect(parseExpense('grab 50k', NOW)).toMatchObject({ categoryHint: 'transport' });
		expect(parseExpense('quà 50k', NOW)).toMatchObject({ categoryHint: null });
	});

	test('no amount is an error', () => {
		expect(parseExpense('an trua', NOW)).toEqual({ ok: false, reason: 'no_amount' });
	});

	test('empty input is an error', () => {
		expect(parseExpense('   ', NOW)).toEqual({ ok: false, reason: 'empty' });
	});
});
