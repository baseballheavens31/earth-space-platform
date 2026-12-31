/**
 * Shared sums for the storm record pages (tornado, hail and hurricane history, hurricane seasons, disaster declarations):
 * how many years had at least one event, full tables with filters, hail grouped by day, storms by month, whether a
 * FEMA declaration is still taking applications from households.
 */
import type { HailReport, Season, Tornado } from './batch12';

/** Years from `from` to `to` (inclusive) in which at least one event happened, and the share. */
export function yearsWithEvent(years: number[], from: number, to: number): { years: number; of: number; share: number } {
  const of = Math.max(0, to - from + 1);
  const set = new Set(years.filter((y) => y >= from && y <= to));
  return { years: set.size, of, share: of ? set.size / of : 0 };
}

/** "every year", "most years (8 in 10)", "about 1 year in 4", "about 1 year in 40", or "none of the N years". */
export function oddsWords(share: number): string {
  if (share <= 0) return 'in none of the years on record';
  if (share >= 0.995) return 'every year';
  if (share >= 0.55) return `in most years (about ${Math.round(share * 10)} in 10)`;
  return `about 1 year in ${Math.max(2, Math.round(1 / share))}`;
}

// ---------- Tornadoes ----------

export type TornadoSort = 'newest' | 'strongest' | 'deadliest' | 'longest' | 'closest';

/** Tornadoes at or above a rating (null = all, unrated included), sorted. */
export function tornadoTable(list: Tornado[], minRating: number | null, sort: TornadoSort): Tornado[] {
  const pool = minRating === null ? [...list] : list.filter((t) => t.mag !== null && t.mag >= minRating);
  const newer = (a: Tornado, b: Tornado) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const by: Record<TornadoSort, (a: Tornado, b: Tornado) => number> = {
    newest: newer,
    strongest: (a, b) => (b.mag ?? -1) - (a.mag ?? -1) || b.lengthMi - a.lengthMi || newer(a, b),
    deadliest: (a, b) => b.deaths - a.deaths || b.injuries - a.injuries || newer(a, b),
    longest: (a, b) => b.lengthMi - a.lengthMi || newer(a, b),
    closest: (a, b) => a.distanceMi - b.distanceMi || newer(a, b),
  };
  return pool.sort(by[sort]);
}

// ---------- Hail ----------

export interface HailDay {
  date: string;
  year: number;
  /** Largest stone reported that day within the radius, inches. */
  maxIn: number;
  reports: number;
  /** Closest report to the place that day, miles. */
  nearestMi: number;
  /** Distance of the largest report, miles. */
  maxAtMi: number;
}

/** Hail reports grouped by day (UTC date as NOAA logs it), newest first. */
export function hailDays(list: HailReport[]): HailDay[] {
  const m = new Map<string, HailDay>();
  for (const h of list) {
    const d = m.get(h.date);
    if (!d) {
      m.set(h.date, { date: h.date, year: h.year, maxIn: h.sizeIn, reports: 1, nearestMi: h.distanceMi, maxAtMi: h.distanceMi });
      continue;
    }
    d.reports++;
    d.nearestMi = Math.min(d.nearestMi, h.distanceMi);
    if (h.sizeIn > d.maxIn || (h.sizeIn === d.maxIn && h.distanceMi < d.maxAtMi)) {
      d.maxIn = h.sizeIn;
      d.maxAtMi = h.distanceMi;
    }
  }
  return [...m.values()].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// ---------- Hurricanes near a place ----------

/** Count by calendar month (1-12) of the dates given as ISO strings (UTC). */
export function byMonthIso(isos: string[]): number[] {
  const out = Array.from({ length: 12 }, () => 0);
  for (const s of isos) {
    const m = Number(s.slice(5, 7));
    if (m >= 1 && m <= 12) out[m - 1]!++;
  }
  return out;
}

// ---------- Hurricane seasons ----------

export type SeasonKey = 'year' | 'named' | 'hurricanes' | 'majors' | 'ace' | 'strongestKt';

/** Seasons sorted by a column, highest first (year: newest first); ties go to the newer season. */
export function sortSeasons(list: Season[], key: SeasonKey): Season[] {
  return [...list].sort((a, b) => (key === 'year' ? b.year - a.year : (b[key] ?? -1) - (a[key] ?? -1) || b.year - a.year));
}

// ---------- FEMA declarations ----------

export interface FilingWindow {
  /** Declaration number. */
  number: number;
  title: string;
  /** Last day to apply (YYYY-MM-DD), or null when FEMA has not set one yet. */
  deadline: string | null;
  /** Days left including today, when there is a deadline. */
  daysLeft: number | null;
}

/**
 * Declarations with help for households that still take applications on `today` (YYYY-MM-DD): the last filing date
 * is today or later, or no date has been set yet and the declaration is under 60 days old (FEMA's usual first window).
 */
export function openForHouseholds(
  list: { number: number; title: string; date: string; households: boolean; lastIaDate: string | null }[],
  today: string,
): FilingWindow[] {
  const day = (s: string) => Date.parse(`${s}T00:00:00Z`) / 86_400_000;
  const out: FilingWindow[] = [];
  for (const d of list) {
    if (!d.households || !d.date) continue;
    if (d.lastIaDate) {
      if (d.lastIaDate >= today) out.push({ number: d.number, title: d.title, deadline: d.lastIaDate, daysLeft: day(d.lastIaDate) - day(today) + 1 });
    } else if (day(today) - day(d.date) < 60 && d.date <= today) {
      out.push({ number: d.number, title: d.title, deadline: null, daysLeft: null });
    }
  }
  return out;
}

/** Counts per decade from the first decade in the list to the decade of `lastYear`. */
export function perDecade(years: number[], lastYear: number): { decade: number; count: number }[] {
  if (!years.length) return [];
  const first = Math.floor(Math.min(...years) / 10) * 10;
  const out: { decade: number; count: number }[] = [];
  for (let d = first; d <= lastYear; d += 10) out.push({ decade: d, count: years.filter((y) => y >= d && y < d + 10).length });
  return out;
}
