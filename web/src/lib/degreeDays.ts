/**
 * Growing degree days (GDD) from daily high and low temperatures, °F.
 *  - Average method: max(0, (high + low) / 2 − base).
 *  - Corn method (the "86/50" method of the US corn belt): the high is capped at 86 °F and the low (and high) raised to
 *    50 °F before averaging, so a day can add 0 to 36 GDD.
 * Normals use the same sum on the NOAA 1991–2020 daily normal high and low, so they are the GDD of a typical day,
 * which can differ by a few percent from the average of each year's GDD (cool days count 0, not negative).
 */
import { acisNum } from './batch3';

export type GddMethod = 'average' | 'corn';

/** Base temperatures growers use, °F, with what each is for. */
export const GDD_BASES: { base: number; label: string }[] = [
  { base: 32, label: '32 °F (0 °C): wheat, barley, oats' },
  { base: 41, label: '41 °F (5 °C): alfalfa, canola, many fruit trees' },
  { base: 45, label: '45 °F (7 °C): potatoes, peas, sugar beets' },
  { base: 50, label: '50 °F (10 °C): corn, soybeans, tomatoes, most insects' },
  { base: 60, label: '60 °F (15.6 °C): cotton, peanuts' },
];

export function gddDay(high: number, low: number, base: number, method: GddMethod = 'average'): number {
  if (method === 'corn') {
    const hi = Math.max(50, Math.min(86, high));
    const lo = Math.max(50, Math.min(86, low));
    return Math.max(0, (hi + lo) / 2 - 50);
  }
  return Math.max(0, (high + low) / 2 - base);
}

export interface TempDay {
  date: string;
  high: number | null;
  low: number | null;
  normalHigh: number | null;
  normalLow: number | null;
}

/** ACIS StnData rows [date, maxt, mint, maxt normal, mint normal] → TempDay[]. */
export function parseTempDays(body: unknown): TempDay[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  return data.flatMap((r) => {
    if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r[0])) return [];
    return [{ date: r[0], high: acisNum(r[1]), low: acisNum(r[2]), normalHigh: acisNum(r[3]), normalLow: acisNum(r[4]) }];
  });
}

export interface GddTotal {
  /** GDD from observed days. */
  total: number;
  /** GDD a typical 1991–2020 year would have had over the same days; null without normals. */
  normal: number | null;
  /** Days in the window, and days with both a high and a low. */
  days: number;
  reported: number;
}

/** GDD summed over [from, to] (ISO dates, inclusive). Missing days add nothing and are counted in reported. */
export function gddBetween(rows: TempDay[], from: string, to: string, base: number, method: GddMethod): GddTotal {
  let total = 0, normal = 0, days = 0, reported = 0, normals = 0;
  for (const r of rows) {
    if (r.date < from || r.date > to) continue;
    days++;
    if (r.high !== null && r.low !== null) {
      total += gddDay(r.high, r.low, base, method);
      reported++;
    }
    if (r.normalHigh !== null && r.normalLow !== null) {
      normal += gddDay(r.normalHigh, r.normalLow, base, method);
      normals++;
    }
  }
  return { total, normal: normals >= days * 0.9 && days > 0 ? normal : null, days, reported };
}

/** The same month and day in another year (29 February becomes 28 February). */
export function sameDayIn(iso: string, year: number): string {
  const md = iso.slice(5);
  return md === '02-29' && !(year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? `${year}-02-28` : `${year}-${md}`;
}

/** Running total of daily GDD and of the normal from `from`, one point per day in the rows (ascending). */
export function gddRunning(rows: TempDay[], from: string, to: string, base: number, method: GddMethod): { date: string; total: number; normal: number | null }[] {
  let t = 0, n = 0, haveNormal = true;
  const out: { date: string; total: number; normal: number | null }[] = [];
  for (const r of rows) {
    if (r.date < from || r.date > to) continue;
    if (r.high !== null && r.low !== null) t += gddDay(r.high, r.low, base, method);
    if (r.normalHigh !== null && r.normalLow !== null) n += gddDay(r.normalHigh, r.normalLow, base, method);
    else haveNormal = false;
    out.push({ date: r.date, total: t, normal: haveNormal ? n : null });
  }
  return out;
}

/**
 * How many days ahead (+) or behind (−) of normal a running total is: the day on which a typical year reaches the
 * same total, compared with the last day. Null when the normal never reaches it in the window or there is too little heat.
 */
export function daysAheadOfNormal(running: { date: string; total: number; normal: number | null }[]): number | null {
  const last = running.at(-1);
  if (!last || last.normal === null || last.total < 25 || last.normal < 25) return null;
  if (last.total >= last.normal) {
    // Ahead: the normal would need more days to catch up; measured backwards, how early we reached the normal's total.
    const i = running.findIndex((p) => p.total >= last.normal!);
    return i < 0 ? null : running.length - 1 - i;
  }
  const j = running.findIndex((p) => p.normal !== null && p.normal >= last.total);
  return j < 0 ? null : -(running.length - 1 - j);
}

/** Month-by-month GDD for one calendar year: observed (null for months not begun or with most days missing) and normal. */
export function gddByMonth(rows: TempDay[], year: number, base: number, method: GddMethod): { month: number; total: number | null; normal: number | null }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const m = String(i + 1).padStart(2, '0');
    const from = `${year}-${m}-01`, to = `${year}-${m}-31`;
    const g = gddBetween(rows, from, to, base, method);
    return { month: i + 1, total: g.days > 0 && g.reported >= g.days * 0.8 ? g.total : null, normal: g.normal };
  });
}
