import { readLocalTelemetry } from './telemetry.js';

export type ModeTotals = { mode: string; seconds: number; rounds: number; correct: number; wrong: number };

function dayKey(ts = Date.now()): string {
	return new Date(ts).toISOString().slice(0, 10);
}

export function totalsByMode(days = 30): ModeTotals[] {
	const cutoff = dayKey(Date.now() - days * 24 * 60 * 60 * 1000);
	const map = new Map<string, ModeTotals>();
	for (const b of readLocalTelemetry()) {
		if (b.day < cutoff) continue;
		const cur = map.get(b.mode) ?? { mode: b.mode, seconds: 0, rounds: 0, correct: 0, wrong: 0 };
		cur.seconds += b.seconds;
		cur.rounds += b.rounds;
		cur.correct += b.correct;
		cur.wrong += b.wrong;
		map.set(b.mode, cur);
	}
	return [...map.values()].sort((a, b) => b.seconds - a.seconds);
}

export function todayTotals() {
	const today = dayKey();
	let seconds = 0;
	let rounds = 0;
	let correct = 0;
	let wrong = 0;
	for (const b of readLocalTelemetry()) {
		if (b.day !== today) continue;
		seconds += b.seconds;
		rounds += b.rounds;
		correct += b.correct;
		wrong += b.wrong;
	}
	return { seconds, rounds, correct, wrong };
}

export function formatDurationShort(sec: number): string {
	const m = Math.floor(sec / 60);
	if (m < 60) return `${m}m`;
	const h = Math.floor(m / 60);
	return `${h}h ${m % 60}m`;
}
