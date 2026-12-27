/**
 * Frost dates from a daily series of minimum temperatures: for each cold season, the last frost before
 * midsummer (spring) and the first frost after it (autumn), then the dates by which that happened in 1, 5 and
 * 9 years out of 10. Works in both hemispheres: the season runs from midwinter to midwinter (15 January in the
 * north, 15 July in the south).
 */

export interface FrostDay {
  /** Days after midwinter (0 = 15 January in the north, 15 July in the south). */
  offset: number;
}
export interface FrostDates {
  /** Seasons with a complete record. */
  seasons: number;
  /** Seasons in which at least one day reached the threshold. */
  seasonsWithFrost: number;
  /** Last spring frost: early (1 year in 10 it ended by then), median, late (1 year in 10 it came later). */
  lastSpring: { early: number; median: number; late: number } | null;
  /** First autumn frost: early (1 year in 10 it came by then), median, late. */
  firstAutumn: { early: number; median: number; late: number } | null;
  /** Median days between the last spring frost and the first autumn frost. */
  frostFreeDays: number | null;
  /** Seasons with frost on some day in every month: no frost-free season to speak of. */
  frostEveryMonth: boolean;
}

const DAY = 86_400_000;

/** Percentile by linear interpolation, p in 0..1. */
export function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return NaN;
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (i - lo);
}

/**
 * @param dates  ISO dates (YYYY-MM-DD), consecutive days
 * @param tmin   daily minimum temperature in °C, null where missing
 * @param lat    latitude, for the hemisphere
 * @param threshold  °C, 0 for a frost (32 °F), −2.2 for a hard freeze (28 °F)
 */
export function frostDates(dates: string[], tmin: (number | null)[], lat: number, threshold = 0): FrostDates {
  const south = lat < 0;
  const t0 = Date.parse(`${dates[0]}T00:00:00Z`);
  const firstYear = Number(dates[0]!.slice(0, 4));
  const lastYear = Number(dates[dates.length - 1]!.slice(0, 4));
  const lasts: number[] = [], firsts: number[] = [], seasonsLen: number[] = [];
  let seasons = 0, withFrost = 0, everyMonth = 0;
  for (let y = firstYear; y <= lastYear; y++) {
    // Midwinter to the next midwinter.
    const start = Date.UTC(y, south ? 6 : 0, 15);
    const mid = Date.UTC(y, south ? 12 : 6, 15); // midsummer
    const end = Date.UTC(y + 1, south ? 6 : 0, 15);
    const i0 = Math.round((start - t0) / DAY), i1 = Math.round((mid - t0) / DAY), i2 = Math.round((end - t0) / DAY);
    if (i0 < 0 || i2 > dates.length) continue;
    let missing = 0;
    for (let i = i0; i < i2; i++) if (tmin[i] == null) missing++;
    if (missing > 15) continue;
    seasons++;
    let last = -1, first = -1;
    const months = new Set<number>();
    for (let i = i0; i < i2; i++) {
      const v = tmin[i];
      if (v == null || v > threshold) continue;
      months.add(new Date(t0 + i * DAY).getUTCMonth());
      if (i < i1) last = i - i0;
      else if (first < 0) first = i - i0;
    }
    if (last >= 0 || first >= 0) withFrost++;
    if (months.size === 12) everyMonth++;
    if (last >= 0) lasts.push(last);
    if (first >= 0) firsts.push(first);
    if (last >= 0 && first >= 0) seasonsLen.push(first - last - 1);
  }
  lasts.sort((a, b) => a - b);
  firsts.sort((a, b) => a - b);
  seasonsLen.sort((a, b) => a - b);
  // Spring and autumn dates only when frost is a regular event: in at least half of the seasons.
  const regular = (n: number) => seasons > 0 && n >= seasons / 2;
  return {
    seasons,
    seasonsWithFrost: withFrost,
    lastSpring: regular(lasts.length)
      ? { early: Math.round(percentile(lasts, 0.1)), median: Math.round(percentile(lasts, 0.5)), late: Math.round(percentile(lasts, 0.9)) }
      : null,
    firstAutumn: regular(firsts.length)
      ? { early: Math.round(percentile(firsts, 0.1)), median: Math.round(percentile(firsts, 0.5)), late: Math.round(percentile(firsts, 0.9)) }
      : null,
    frostFreeDays: regular(seasonsLen.length) ? Math.round(percentile(seasonsLen, 0.5)) : null,
    frostEveryMonth: seasons > 0 && everyMonth >= seasons / 2,
  };
}

/** The calendar date (UTC, year 2001) of an offset from midwinter, for display. */
export function frostOffsetToDate(offset: number, lat: number): Date {
  return new Date(Date.UTC(2001, lat < 0 ? 6 : 0, 15) + offset * DAY);
}
