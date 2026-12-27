/** Long-term change at one place from a daily series: yearly means, linear trend, decade counts of hot and frost days. */

export interface YearValue {
  year: number;
  value: number;
}

/** Mean of each calendar year with at least 330 days of data. */
export function yearlyMeans(dates: string[], values: (number | null)[]): YearValue[] {
  const sums = new Map<number, { s: number; n: number }>();
  dates.forEach((d, i) => {
    const v = values[i];
    if (v == null) return;
    const y = Number(d.slice(0, 4));
    const e = sums.get(y) ?? { s: 0, n: 0 };
    e.s += v;
    e.n++;
    sums.set(y, e);
  });
  return [...sums.entries()]
    .filter(([, e]) => e.n >= 330)
    .map(([year, e]) => ({ year, value: e.s / e.n }))
    .sort((a, b) => a.year - b.year);
}

/** Least-squares slope, per year, and intercept. */
export function linearTrend(points: YearValue[]): { slope: number; intercept: number } | null {
  if (points.length < 10) return null;
  const n = points.length;
  const mx = points.reduce((a, p) => a + p.year, 0) / n;
  const my = points.reduce((a, p) => a + p.value, 0) / n;
  let num = 0, den = 0;
  for (const p of points) {
    num += (p.year - mx) * (p.value - my);
    den += (p.year - mx) ** 2;
  }
  const slope = num / den;
  return { slope, intercept: my - slope * mx };
}

/** Mean of the yearly values from `from` to `to` inclusive. */
export function periodMean(points: YearValue[], from: number, to: number): number | null {
  const p = points.filter((x) => x.year >= from && x.year <= to);
  return p.length >= Math.min(5, to - from + 1) ? p.reduce((a, x) => a + x.value, 0) / p.length : null;
}

/** Average number of days per year at or above (`above`) or at or below a threshold, per decade (1950 = 1950-1959). */
export function daysPerYearByDecade(dates: string[], values: (number | null)[], threshold: number, above: boolean): { decade: number; days: number }[] {
  const byYear = new Map<number, { hits: number; n: number }>();
  dates.forEach((d, i) => {
    const v = values[i];
    if (v == null) return;
    const y = Number(d.slice(0, 4));
    const e = byYear.get(y) ?? { hits: 0, n: 0 };
    e.n++;
    if (above ? v >= threshold : v <= threshold) e.hits++;
    byYear.set(y, e);
  });
  const byDecade = new Map<number, number[]>();
  for (const [y, e] of byYear) {
    if (e.n < 330) continue;
    const d = Math.floor(y / 10) * 10;
    byDecade.set(d, [...(byDecade.get(d) ?? []), (e.hits * 365) / e.n]);
  }
  return [...byDecade.entries()]
    .filter(([, ys]) => ys.length >= 5)
    .map(([decade, ys]) => ({ decade, days: ys.reduce((a, b) => a + b, 0) / ys.length }))
    .sort((a, b) => a.decade - b.decade);
}
