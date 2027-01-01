/**
 * Helpers for /largest-earthquakes (every magnitude 8+ in the USGS catalogue since 1900) and
 * /earthquakes-per-year (how many quakes of each size happen in a year, and this year's pace).
 * Pure functions so they can be tested against published USGS figures.
 */

export interface QuakeLite {
  mag: number;
  /** ISO time. */
  time: string;
  place: string | null;
}

/**
 * Relative seismic energy: radiated energy grows by 10^1.5 (about 31.6) per magnitude step
 * (Gutenberg-Richter energy relation, log10 E = 1.5 M + 4.8 in joules).
 */
export const energyJoules = (m: number) => 10 ** (1.5 * m + 4.8);

/** How many times more energy magnitude a releases than magnitude b. */
export const energyRatio = (a: number, b: number) => 10 ** (1.5 * (a - b));

/** The region USGS names last in its place text: "offshore Bio-Bio, Chile" gives "Chile". */
export function regionOf(place: string | null | undefined): string {
  const t = (place ?? '').trim();
  if (!t) return 'Unnamed area';
  const parts = t.split(',');
  const last = parts[parts.length - 1]!.trim();
  // Place texts without a comma are whole region names ("Kuril Islands", "south of the Fiji Islands").
  return last.replace(/^(off|near|south of|north of|east of|west of|offshore)( the)? (coast of )?/i, '').replace(/^the /i, '') || t;
}

/** Sorts strongest first; ties go to the earlier quake, so the list is stable. */
export function byMagnitude<T extends QuakeLite>(list: T[]): T[] {
  return [...list].sort((a, b) => b.mag - a.mag || Date.parse(a.time) - Date.parse(b.time));
}

/** Count per decade from `from` (a decade start) through the decade holding `until`. */
export function decadeCounts(list: QuakeLite[], from: number, until: Date): { decade: number; count: number }[] {
  const last = Math.floor(until.getUTCFullYear() / 10) * 10;
  const out: { decade: number; count: number }[] = [];
  for (let d = from; d <= last; d += 10) out.push({ decade: d, count: 0 });
  for (const q of list) {
    const y = new Date(q.time).getUTCFullYear();
    const row = out.find((r) => y >= r.decade && y < r.decade + 10);
    if (row) row.count += 1;
  }
  return out;
}

/** Each quake's share of the total energy of the list (0 to 1), in the list's order. */
export function energyShares(list: QuakeLite[]): number[] {
  const e = list.map((q) => energyRatio(q.mag, 8));
  const total = e.reduce((s, x) => s + x, 0);
  return e.map((x) => (total ? x / total : 0));
}

/** Regions with the most quakes in the list, most first (ties alphabetical). */
export function topRegions(list: QuakeLite[], n = 8): { region: string; count: number; largest: number }[] {
  const m = new Map<string, { count: number; largest: number }>();
  for (const q of list) {
    const r = regionOf(q.place);
    const v = m.get(r) ?? { count: 0, largest: 0 };
    v.count += 1;
    v.largest = Math.max(v.largest, q.mag);
    m.set(r, v);
  }
  return [...m.entries()]
    .map(([region, v]) => ({ region, ...v }))
    .sort((a, b) => b.count - a.count || b.largest - a.largest || a.region.localeCompare(b.region))
    .slice(0, n);
}

/** Whole years between the last quake in the list and `now`. */
export function yearsSinceLast(list: QuakeLite[], now: Date): number | null {
  if (list.length === 0) return null;
  const t = Math.max(...list.map((q) => Date.parse(q.time)));
  return (now.getTime() - t) / (365.25 * 86_400_000);
}

// ---- Earthquakes per year.

/**
 * USGS long-term yearly averages by magnitude band, worldwide (the USGS "Earthquake Facts &
 * Statistics" averages since 1900 for 7 and up, since 1990 below): 8+ about 1, 7 to 7.9 about 15,
 * 6 to 6.9 about 134, 5 to 5.9 about 1,319, 4 to 4.9 about 13,000.
 */
export const YEARLY_AVERAGE: { band: string; min: number; max: number | null; perYear: number }[] = [
  { band: '8 and up', min: 8, max: null, perYear: 1 },
  { band: '7 to 7.9', min: 7, max: 8, perYear: 15 },
  { band: '6 to 6.9', min: 6, max: 7, perYear: 134 },
  { band: '5 to 5.9', min: 5, max: 6, perYear: 1319 },
  { band: '4 to 4.9', min: 4, max: 5, perYear: 13_000 },
];

/** Fraction of the UTC calendar year that has passed at `now` (0 to 1). */
export function yearFraction(now: Date): number {
  const y = now.getUTCFullYear();
  const start = Date.UTC(y, 0, 1);
  const end = Date.UTC(y + 1, 0, 1);
  return (now.getTime() - start) / (end - start);
}

/**
 * "At least" counts (M4+, M5+, ...) to counts per band. `atLeast` is keyed by the band's lower
 * magnitude; a missing key gives null for the bands that need it.
 */
export function bandsFromAtLeast(atLeast: Record<number, number | null>): Record<number, number | null> {
  const out: Record<number, number | null> = {};
  for (const b of YEARLY_AVERAGE) {
    const lo = atLeast[b.min];
    const hi = b.max === null ? 0 : atLeast[b.max];
    out[b.min] = lo == null || hi == null ? null : Math.max(0, lo - hi);
  }
  return out;
}

/**
 * The full-year count this year is on course for, if quakes keep coming at the rate so far.
 * Null in the first 3 days of the year, when a pace means nothing.
 */
export function paceForYear(countSoFar: number, now: Date): number | null {
  const f = yearFraction(now);
  if (f < 3 / 365) return null;
  return countSoFar / f;
}

/** Counts per calendar year from `from` through `to`, zero-filled. */
export function countByYear(list: QuakeLite[], from: number, to: number): { year: number; count: number }[] {
  const out = new Map<number, number>();
  for (let y = from; y <= to; y += 1) out.set(y, 0);
  for (const q of list) {
    const y = new Date(q.time).getUTCFullYear();
    if (out.has(y)) out.set(y, out.get(y)! + 1);
  }
  return [...out.entries()].map(([year, count]) => ({ year, count }));
}

/** Smallest, largest and average of yearly counts (average to one decimal). */
export function yearStats(rows: { year: number; count: number }[]): { min: { year: number; count: number }; max: { year: number; count: number }; mean: number } | null {
  if (rows.length === 0) return null;
  let min = rows[0]!;
  let max = rows[0]!;
  for (const r of rows) {
    if (r.count < min.count) min = r;
    if (r.count > max.count) max = r;
  }
  const mean = Math.round((rows.reduce((s, r) => s + r.count, 0) / rows.length) * 10) / 10;
  return { min, max, mean };
}
