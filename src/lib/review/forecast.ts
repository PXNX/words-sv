// What the review ledger brings back over the next days, for the Repeat page: one count per local
// day, today first. Pure; `now` comes from the caller.
import type { ReviewEntry } from './ledger.js';

export type ForecastDay = { date: Date; count: number };

const dayStart = (time: number, offset = 0) => {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
};

/** Everything due already counts for today, so the first bar matches the page's "due now". */
export function reviewForecast(entries: readonly ReviewEntry[], now: number, days = 7): ForecastDay[] {
  const forecast = Array.from({ length: days }, (_, at) => ({ date: dayStart(now, at), count: 0 }));
  for (const { dueAt, lapses } of entries) {
    if (lapses > 0) {
      forecast[0]!.count += 1;
      continue;
    }
    // Zero means "in normal rotation", not a date.
    if (dueAt <= 0) continue;
    const day = dueAt <= now ? 0 : forecast.findLastIndex(({ date }) => date.getTime() <= dueAt);
    if (day >= 0 && dueAt < dayStart(now, days).getTime()) forecast[day]!.count += 1;
  }
  return forecast;
}
