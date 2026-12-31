/**
 * Small sums shared by the climate record pages (/climate, /methane, /global-temperature, /ozone-layer, /greenland-melt).
 * Everything here is worked out from the published records the pages already load; nothing is estimated.
 */

export interface MonthValue {
  year: number;
  month: number;
  value: number;
}

export interface YearValue {
  year: number;
  value: number;
}

/** The latest month against the same calendar month one and ten years earlier (null where that month is missing). */
export function sameMonthChanges(rows: MonthValue[]): { latest: MonthValue; oneYear: number | null; tenYears: number | null } | null {
  const latest = rows.at(-1);
  if (!latest) return null;
  const at = (back: number) => rows.find((r) => r.year === latest.year - back && r.month === latest.month);
  const one = at(1), ten = at(10);
  return { latest, oneYear: one ? latest.value - one.value : null, tenYears: ten ? latest.value - ten.value : null };
}

/** Means of complete calendar years (all 12 months), with the change from the year before when that year is complete too. */
export function completeYears(rows: MonthValue[]): { year: number; mean: number; rise: number | null }[] {
  const by = new Map<number, number[]>();
  for (const r of rows) by.set(r.year, [...(by.get(r.year) ?? []), r.value]);
  const years = [...by.entries()]
    .filter(([, v]) => v.length === 12)
    .map(([year, v]) => ({ year, mean: v.reduce((a, b) => a + b, 0) / 12 }))
    .sort((a, b) => a.year - b.year);
  return years.map((y, i) => ({ ...y, rise: i > 0 && years[i - 1]!.year === y.year - 1 ? y.mean - years[i - 1]!.mean : null }));
}

/**
 * The average yearly rise in each decade (1980s = 1980–1989). A decade counts only with at least `minYears` rises,
 * and `partial` marks one that is not over yet.
 */
export function decadeRises(
  years: { year: number; rise: number | null }[],
  minYears = 3,
): { decade: number; meanRise: number; years: number; partial: boolean }[] {
  const by = new Map<number, number[]>();
  for (const y of years) if (y.rise !== null) by.set(Math.floor(y.year / 10) * 10, [...(by.get(Math.floor(y.year / 10) * 10) ?? []), y.rise]);
  return [...by.entries()]
    .filter(([, v]) => v.length >= minYears)
    .sort((a, b) => a[0] - b[0])
    .map(([decade, v]) => ({ decade, meanRise: v.reduce((a, b) => a + b, 0) / v.length, years: v.length, partial: v.length < 10 }));
}

/** Least-squares slope of value against year, times ten: the change per decade over `from`–`to` inclusive. */
export function trendPerDecade(points: YearValue[], from: number, to: number): number | null {
  const p = points.filter((x) => x.year >= from && x.year <= to);
  if (p.length < 3) return null;
  const mx = p.reduce((s, x) => s + x.year, 0) / p.length;
  const my = p.reduce((s, x) => s + x.value, 0) / p.length;
  let num = 0, den = 0;
  for (const x of p) {
    num += (x.year - mx) * (x.value - my);
    den += (x.year - mx) ** 2;
  }
  return den ? (num / den) * 10 : null;
}

/**
 * Each month of `year` with its rank among the same calendar month in every year of the record (1 = highest),
 * so "November 2026 was the warmest November on record" can be read straight off.
 */
export function monthRanks(rows: MonthValue[], year: number): { month: number; value: number; rank: number; of: number }[] {
  return rows
    .filter((r) => r.year === year)
    .sort((a, b) => a.month - b.month)
    .map((r) => {
      const same = rows.filter((x) => x.month === r.month);
      return { month: r.month, value: r.value, rank: 1 + same.filter((x) => x.value > r.value).length, of: same.length };
    });
}

/** Rank of `year` when the years are sorted by `get`, 1 = the largest (or the smallest with `lowestFirst`). */
export function rankOf<T extends { year: number }>(list: T[], year: number, get: (t: T) => number, lowestFirst = false): { rank: number; of: number } | null {
  const me = list.find((t) => t.year === year);
  if (!me) return null;
  const v = get(me);
  const better = list.filter((t) => (lowestFirst ? get(t) < v : get(t) > v)).length;
  return { rank: better + 1, of: list.length };
}

/** One melt season in plain numbers: total melt against the median season, the peak, and how many days a tenth of the ice sheet or more was melting. */
export interface MeltSeasonSummary {
  totalVsMedian: number | null;
  peakKm2: number;
  peakDoy: number;
  peakShare: number;
  daysOverTenth: number;
  lastDoy: number;
}

export function meltSeasonSummary(series: [number, number][], median: [number, number][], iceSheetKm2: number): MeltSeasonSummary | null {
  if (!series.length) return null;
  const lastDoy = series[series.length - 1]![0];
  let peakKm2 = -1, peakDoy = 0, total = 0, daysOverTenth = 0;
  for (const [d, v] of series) {
    total += v;
    if (v > peakKm2) { peakKm2 = v; peakDoy = d; }
    if (v >= iceSheetKm2 / 10) daysOverTenth++;
  }
  const medTotal = median.filter(([d]) => d <= lastDoy).reduce((a, [, v]) => a + v, 0);
  return { totalVsMedian: medTotal > 0 ? total / medTotal : null, peakKm2, peakDoy, peakShare: peakKm2 / iceSheetKm2, daysOverTenth, lastDoy };
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

/** "the warmest", "the 3rd warmest" */
export function rankWords(rank: number, word: string): string {
  return rank === 1 ? `the ${word}` : `the ${ordinal(rank)} ${word}`;
}

/** Carbon dioxide in 1750, about 278 ppm (IPCC AR6 WG1, Chapter 2: 278.3 ± 2.9 ppm). */
export const PREINDUSTRIAL_CO2_PPM = 278;
