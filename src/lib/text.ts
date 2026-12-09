/** Lowercase and strip Vietnamese/Latin diacritics, keeping string length 1:1 with the input. */
export function fold(s: string): string {
	return [...s.normalize('NFC')]
		.map((c) => (c === 'đ' || c === 'Đ' ? 'd' : c.normalize('NFD')[0].toLowerCase()))
		.join('');
}
