import { describe, expect, it } from 'vitest';
import { parseOzone } from '@esi/core';
import ozoneFixture from '../../../packages/core/test/fixtures/nasa-ozone-hole.json';
import { completeYears, decadeRises, meltSeasonSummary, monthRanks, rankOf, rankWords, sameMonthChanges, trendPerDecade } from './climateRecords';

const ozone = parseOzone(ozoneFixture);

describe('ozone ranks (NASA Ozone Watch record)', () => {
  it('matches NASA and NOAA: 2025 was the 5th smallest hole since 1992', () => {
    const since1992 = ozone.filter((y) => y.year >= 1992);
    expect(rankOf(since1992, 2025, (y) => y.areaMkm2, true)).toEqual({ rank: 5, of: since1992.length });
  });
  it('finds 2006 as the largest hole and 1994 as the lowest ozone', () => {
    expect(rankOf(ozone, 2006, (y) => y.areaMkm2)).toEqual({ rank: 1, of: 46 });
    expect(rankOf(ozone, 1994, (y) => y.minDu, true)!.rank).toBe(1);
    expect(rankOf(ozone, 1995, (y) => y.areaMkm2)).toBeNull();
  });
});

describe('yearly and same-month changes', () => {
  // NOAA GML's published global methane growth: 2020 +15.2, 2021 +17.8, 2022 +13.2, 2023 +10.9 ppb.
  const means = [1874.5, 1889.7, 1907.5, 1920.7, 1931.6];
  const months = means.flatMap((m, i) => Array.from({ length: 12 }, (_, k) => ({ year: 2019 + i, month: k + 1, value: m })));
  it('computes yearly means and rises for complete years only', () => {
    const y = completeYears([...months, { year: 2024, month: 1, value: 1935 }]);
    expect(y.map((r) => r.year)).toEqual([2019, 2020, 2021, 2022, 2023]);
    expect(y[0]!.rise).toBeNull();
    expect(y.slice(1).map((r) => Number(r.rise!.toFixed(1)))).toEqual([15.2, 17.8, 13.2, 10.9]);
  });
  it('averages the rise by decade and marks an unfinished decade', () => {
    const d = decadeRises(completeYears(months));
    expect(d).toHaveLength(1);
    expect(d[0]!.decade).toBe(2020);
    expect(d[0]!.meanRise).toBeCloseTo((15.2 + 17.8 + 13.2 + 10.9) / 4, 6);
    expect(d[0]!.partial).toBe(true);
    expect(decadeRises(completeYears(months), 5)).toHaveLength(0);
  });
  it('compares the latest month with one and ten years before', () => {
    const rows = [
      { year: 2014, month: 11, value: 397.3 },
      { year: 2025, month: 11, value: 424.8 },
      { year: 2026, month: 11, value: 427.5 },
    ];
    const c = sameMonthChanges(rows)!;
    expect(c.oneYear).toBeCloseTo(2.7, 6);
    expect(c.tenYears).toBeNull();
    const c2 = sameMonthChanges([{ year: 2016, month: 11, value: 403.6 }, ...rows.slice(1)])!;
    expect(c2.tenYears).toBeCloseTo(23.9, 6);
  });
});

describe('trend per decade', () => {
  it('returns the slope of a straight line exactly', () => {
    const pts = Array.from({ length: 50 }, (_, i) => ({ year: 1975 + i, value: -0.1 + 0.02 * i }));
    expect(trendPerDecade(pts, 1975, 2024)).toBeCloseTo(0.2, 10);
  });
  it('ignores the scatter of alternating years', () => {
    const pts = Array.from({ length: 20 }, (_, i) => ({ year: 2000 + i, value: 0.03 * i + (i % 2 ? 0.1 : -0.1) }));
    // Independent check: for the ±0.1 wiggle, sum((x - mean) * z) = 0.1 * (100 - 90) = 1 and sum((x - mean)^2) = 20 * 399 / 12 = 665.
    expect(trendPerDecade(pts, 2000, 2019)).toBeCloseTo((0.03 + 1 / 665) * 10, 10);
    expect(trendPerDecade(pts, 2018, 2019)).toBeNull();
  });
});

describe('month ranks', () => {
  it('ranks each month against the same month of every year', () => {
    const rows = [
      { year: 2024, month: 1, value: 1.2 },
      { year: 2025, month: 1, value: 1.0 },
      { year: 2026, month: 1, value: 1.1 },
      { year: 2024, month: 2, value: 0.9 },
      { year: 2026, month: 2, value: 1.4 },
    ];
    expect(monthRanks(rows, 2026)).toEqual([
      { month: 1, value: 1.1, rank: 2, of: 3 },
      { month: 2, value: 1.4, rank: 1, of: 2 },
    ]);
    expect(rankWords(1, 'warmest')).toBe('the warmest');
    expect(rankWords(3, 'warmest')).toBe('the 3rd warmest');
    expect(rankWords(12, 'warmest')).toBe('the 12th warmest');
  });
});

describe('melt season summary', () => {
  it('sums the season, finds the peak and counts days over a tenth of the ice sheet', () => {
    const median: [number, number][] = [[150, 100_000], [151, 200_000], [152, 100_000], [153, 50_000]];
    const year: [number, number][] = [[150, 150_000], [151, 300_000], [152, 171_000]];
    const s = meltSeasonSummary(year, median, 1_710_000)!;
    expect(s.totalVsMedian).toBeCloseTo(621_000 / 400_000, 10);
    expect(s.peakKm2).toBe(300_000);
    expect(s.peakDoy).toBe(151);
    expect(s.peakShare).toBeCloseTo(300_000 / 1_710_000, 10);
    expect(s.daysOverTenth).toBe(2);
    expect(s.lastDoy).toBe(152);
    expect(meltSeasonSummary([], median, 1_710_000)).toBeNull();
  });
});
