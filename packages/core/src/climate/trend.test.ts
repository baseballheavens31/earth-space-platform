import { describe, expect, it } from 'vitest';
import { daysPerYearByDecade, linearTrend, periodMean, yearlyMeans } from './trend';

function synth(from: number, to: number, base: (year: number, doy: number) => number) {
  const dates: string[] = [], v: number[] = [];
  for (let t = Date.UTC(from, 0, 1); t < Date.UTC(to + 1, 0, 1); t += 86_400_000) {
    const d = new Date(t);
    const y = d.getUTCFullYear();
    const doy = (t - Date.UTC(y, 0, 1)) / 86_400_000;
    dates.push(d.toISOString().slice(0, 10));
    v.push(base(y, doy));
  }
  return { dates, v };
}

describe('climate trend', () => {
  it('recovers a steady warming of 0.25 °C per decade', () => {
    const { dates, v } = synth(1950, 2025, (y, doy) => 10 + 0.025 * (y - 1950) + 8 * Math.sin((2 * Math.PI * doy) / 365.25));
    const years = yearlyMeans(dates, v);
    expect(years).toHaveLength(76);
    const t = linearTrend(years)!;
    expect(t.slope * 10).toBeCloseTo(0.25, 2);
    expect(periodMean(years, 2016, 2025)! - periodMean(years, 1951, 1980)!).toBeCloseTo(0.025 * (2020.5 - 1965.5), 1);
  });
  it('counts hot days per year by decade', () => {
    const { dates, v } = synth(1950, 2019, (y, doy) => (doy < (y >= 2010 ? 20 : 10) ? 32 : 20));
    const hot = daysPerYearByDecade(dates, v, 30, true);
    expect(hot[0]!.decade).toBe(1950);
    expect(hot[0]!.days).toBeCloseTo(10, 0);
    expect(hot[hot.length - 1]!.days).toBeCloseTo(20, 0);
  });
  it('skips years with too little data', () => {
    expect(yearlyMeans(['2000-01-01'], [1])).toEqual([]);
    expect(linearTrend([{ year: 2000, value: 1 }])).toBeNull();
  });
});
