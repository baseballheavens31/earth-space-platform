import type { MonthLevel } from './batch2';

/** Feet to metres (exact international foot). */
export const FT_TO_M = 0.3048;

export interface MonthChange {
  /** The month before the latest one. */
  prev: MonthLevel;
  /** Latest minus previous month, feet. */
  changeFt: number;
  /** Average change between the same two months over 1991-2020, feet (null if fewer than 20 years). */
  usualFt: number | null;
}

const prevMonth = (r: { year: number; month: number }) => (r.month === 1 ? { year: r.year - 1, month: 12 } : { year: r.year, month: r.month - 1 });

/** How far the lake rose or fell since last month, and how much it usually does between those months. */
export function monthChange(rows: MonthLevel[]): MonthChange | null {
  const latest = rows[rows.length - 1];
  if (!latest) return null;
  const pm = prevMonth(latest);
  const prev = rows.find((r) => r.year === pm.year && r.month === pm.month);
  if (!prev) return null;
  const key = (r: { year: number; month: number }) => r.year * 12 + r.month;
  const byKey = new Map(rows.map((r) => [key(r), r.ft]));
  const diffs: number[] = [];
  for (const r of rows) {
    if (r.month !== latest.month || r.year < 1991 || r.year > 2020) continue;
    const before = byKey.get(key(prevMonth(r)));
    if (before !== undefined) diffs.push(r.ft - before);
  }
  const usualFt = diffs.length >= 20 ? diffs.reduce((a, b) => a + b, 0) / diffs.length : null;
  return { prev, changeFt: latest.ft - prev.ft, usualFt };
}

/** Where the latest month ranks among the same calendar month in every year on record (1 = highest). */
export function rankForMonth(rows: MonthLevel[]): { rank: number; of: number; since: number } | null {
  const latest = rows[rows.length - 1];
  if (!latest) return null;
  const same = rows.filter((r) => r.month === latest.month);
  if (same.length < 10) return null;
  const rank = 1 + same.filter((r) => r.ft > latest.ft).length;
  return { rank, of: same.length, since: Math.min(...same.map((r) => r.year)) };
}

/** "highest", "2nd highest", "3rd lowest" and so on, picking whichever end is closer. */
export function rankWords(rank: number, of: number): string {
  const fromTop = rank <= (of + 1) / 2;
  const n = fromTop ? rank : of - rank + 1;
  const word = fromTop ? 'highest' : 'lowest';
  if (n === 1) return word;
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix} ${word}`;
}
