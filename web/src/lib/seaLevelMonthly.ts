/**
 * Monthly mean sea level at one NOAA tide gauge (CO-OPS data API, product=monthly_mean, datum MSL).
 * NOAA data are US federal works (public domain); the same host already serves our tide predictions.
 * Heights are feet above the gauge's own mean sea level datum (the 1983–2001 average).
 */
import type { MonthLevel } from './batch2';

/** CO-OPS returns at most 200 years of monthly means per request. */
export const MAX_YEARS = 200;

export function monthlyMeanUrl(base: string, station: string, endYear: number): string {
  const q = new URLSearchParams({
    product: 'monthly_mean',
    station,
    begin_date: `${endYear - MAX_YEARS + 1}0101`,
    end_date: `${endYear}1231`,
    datum: 'MSL',
    units: 'english',
    time_zone: 'gmt',
    format: 'json',
    application: 'earth-space-platform',
  });
  return `${base}?${q.toString()}`;
}

export interface YearMean {
  year: number;
  ft: number;
  months: number;
}

/** Yearly averages, only for years with at least `minMonths` monthly values (gaps would bias the mean). */
export function yearlyMeans(rows: MonthLevel[], minMonths = 10): YearMean[] {
  const by = new Map<number, number[]>();
  for (const r of rows) by.set(r.year, [...(by.get(r.year) ?? []), r.ft]);
  return [...by.entries()]
    .filter(([, v]) => v.length >= minMonths)
    .map(([year, v]) => ({ year, ft: v.reduce((a, b) => a + b, 0) / v.length, months: v.length }))
    .sort((a, b) => a.year - b.year);
}

/**
 * Least-squares trend in inches per decade, after taking out the usual seasonal swing (each calendar
 * month's own average), the way NOAA fits its long-term trends to monthly means.
 */
export function trendInchesPerDecade(rows: MonthLevel[]): number | null {
  if (rows.length < 24) return null;
  const sums = Array(12).fill(0), counts = Array(12).fill(0);
  for (const r of rows) { sums[r.month - 1] += r.ft; counts[r.month - 1] += 1; }
  const pts = rows.map((r) => ({ x: r.year + (r.month - 0.5) / 12, y: r.ft - sums[r.month - 1] / counts[r.month - 1] }));
  const n = pts.length;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
  let sxy = 0, sxx = 0;
  for (const p of pts) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; }
  if (sxx === 0) return null;
  return (sxy / sxx) * 12 * 10; // ft per year -> inches per decade
}

export interface SeaLevelSummary {
  first: MonthLevel;
  latest: MonthLevel;
  years: YearMean[];
  trend: number | null;
  highest: MonthLevel;
  lowest: MonthLevel;
  /** Average of the latest 12 months minus the average of the first 10 full years, in inches; null if the record is too short. */
  changeSinceStartIn: number | null;
  /** The first full decade used for that change, e.g. [1856, 1865]. */
  startSpan: [number, number] | null;
  /** Average of the latest 12 months, feet on the gauge datum. */
  latest12Ft: number;
  /** Latest 12 months' average against the 1991–2020 average, in inches. */
  vsNormalIn: number | null;
}

const avg = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

export function summarizeSeaLevel(rows: MonthLevel[]): SeaLevelSummary | null {
  if (rows.length < 24) return null;
  const years = yearlyMeans(rows);
  const latest12 = avg(rows.slice(-12).map((r) => r.ft));
  const firstTen = years.slice(0, 10);
  const enough = firstTen.length === 10 && years[years.length - 1]!.year - firstTen[9]!.year >= 10;
  const normalRows = rows.filter((r) => r.year >= 1991 && r.year <= 2020);
  let highest = rows[0]!, lowest = rows[0]!;
  for (const r of rows) { if (r.ft > highest.ft) highest = r; if (r.ft < lowest.ft) lowest = r; }
  return {
    first: rows[0]!,
    latest: rows[rows.length - 1]!,
    years,
    trend: trendInchesPerDecade(rows),
    latest12Ft: latest12,
    highest,
    lowest,
    changeSinceStartIn: enough ? (latest12 - avg(firstTen.map((y) => y.ft))) * 12 : null,
    startSpan: enough ? [firstTen[0]!.year, firstTen[9]!.year] : null,
    vsNormalIn: normalRows.length >= 300 ? (latest12 - avg(normalRows.map((r) => r.ft))) * 12 : null,
  };
}
