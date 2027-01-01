import { describe, expect, it } from 'vitest';
import type { MonthLevel } from './batch2';
import { monthlyMeanUrl, summarizeSeaLevel, trendInchesPerDecade, yearlyMeans } from './seaLevelMonthly';

// Synthetic record: a rise of exactly 0.01 ft a year (1.2 inches per decade) plus a ±0.3 ft seasonal swing.
function record(startYear: number, endYear: number, endMonth = 12): MonthLevel[] {
  const rows: MonthLevel[] = [];
  for (let y = startYear; y <= endYear; y++)
    for (let m = 1; m <= 12; m++) {
      if (y === endYear && m > endMonth) break;
      rows.push({ year: y, month: m, ft: -1 + 0.01 * (y - startYear + (m - 0.5) / 12) + 0.3 * Math.sin((m / 12) * 2 * Math.PI) });
    }
  return rows;
}

describe('monthlyMeanUrl', () => {
  it('asks for the 200 years CO-OPS allows, on the MSL datum, in feet', () => {
    const u = new URL(monthlyMeanUrl('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter', '8518750', 2026));
    expect(u.searchParams.get('product')).toBe('monthly_mean');
    expect(u.searchParams.get('begin_date')).toBe('18270101');
    expect(u.searchParams.get('end_date')).toBe('20261231');
    expect(u.searchParams.get('datum')).toBe('MSL');
    expect(u.searchParams.get('units')).toBe('english');
  });
});

describe('trendInchesPerDecade', () => {
  it('recovers 0.01 ft a year as 1.2 inches per decade despite the seasonal swing', () => {
    expect(trendInchesPerDecade(record(1900, 2025))).toBeCloseTo(1.2, 3); // removing monthly means takes a sliver of the trend with it
  });
  it('needs at least two years', () => {
    expect(trendInchesPerDecade(record(2024, 2024))).toBeNull();
  });
});

describe('yearlyMeans', () => {
  it('drops years with fewer than 10 months', () => {
    const rows = record(2000, 2002, 6);
    expect(yearlyMeans(rows).map((y) => y.year)).toEqual([2000, 2001]);
    // The seasonal sine averages to zero over a whole year, leaving the trend at mid-year.
    expect(yearlyMeans(rows)[0]!.ft).toBeCloseTo(-1 + 0.005, 6);
  });
});

describe('summarizeSeaLevel', () => {
  it('measures the latest 12 months against the first full decade and 1991-2020', () => {
    const s = summarizeSeaLevel(record(1900, 2025))!;
    // Latest 12 months are centred on mid-2025 (125.5 years in), the first decade on 1905.0 (5 years in): 120.5 years * 0.12 in.
    expect(s.changeSinceStartIn).toBeCloseTo(120.5 * 0.12, 6);
    expect(s.startSpan).toEqual([1900, 1909]);
    // 1991-2020 is centred on 2006.0 (106 years in); 19.5 years * 0.12 in.
    expect(s.vsNormalIn).toBeCloseTo(19.5 * 0.12, 6);
    expect(s.highest.year).toBe(2025);
    expect(s.lowest.year).toBe(1900);
    expect(s.years).toHaveLength(126);
  });
  it('leaves the long comparisons out of a short record', () => {
    const s = summarizeSeaLevel(record(2015, 2025))!;
    expect(s.changeSinceStartIn).toBeNull();
    expect(s.vsNormalIn).toBeNull();
    expect(summarizeSeaLevel(record(2025, 2025))).toBeNull();
  });
});
