export const TZ = 'Asia/Ho_Chi_Minh';

/** YYYY-MM-DD of `now` in Ho Chi Minh time. */
export function localDate(now: Date): string {
	return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
}

export function shiftDays(date: string, delta: number): string {
	const [y, m, d] = date.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

export function monthRange(date: string): { from: string; to: string } {
	const [y, m] = date.split('-').map(Number);
	const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
	const mm = String(m).padStart(2, '0');
	return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${String(last).padStart(2, '0')}` };
}

export function formatVnd(n: number): string {
	return new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
}
