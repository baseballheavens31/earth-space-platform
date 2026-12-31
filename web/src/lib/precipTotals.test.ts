import { describe, expect, it } from 'vitest';
import { parseDailyClimate } from './batch3';
import { directionWord, fullYearTotal, monthLabel, monthTotals, nearbyGauges } from './precipTotals';

/** Daily rows from start for n days: rain 0.10 in on odd days of the month, normal 0.05 a day. */
function rows(start: string, n: number, missing: string[] = []) {
  const data: string[][] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.parse(`${start}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10);
    const odd = Number(d.slice(8)) % 2 === 1;
    data.push([d, missing.includes(d) ? 'M' : odd ? '0.10' : 'T', '0.05', odd ? '1.0' : '0.0', '2', '0.2']);
  }
  return parseDailyClimate({ data });
}

describe('month by month', () => {
  it('sums each month against the normal to date', () => {
    const m = monthTotals(rows('2026-11-01', 45), 'pcpn');
    expect(m.map((x) => x.month)).toEqual(['2026-11', '2026-12']);
    // November: 15 odd days of 30 → 1.50 in; normal 30 × 0.05.
    expect(m[0]!.total).toBeCloseTo(1.5);
    expect(m[0]!.normal).toBeCloseTo(1.5);
    expect(m[0]).toMatchObject({ reported: 30, days: 30 });
    // 1–15 December: 8 odd days → 0.80 in; normal 15 × 0.05 = 0.75.
    expect(m[1]!.total).toBeCloseTo(0.8);
    expect(m[1]!.normal).toBeCloseTo(0.75);
    expect(monthTotals(rows('2026-11-01', 45), 'snow')[0]!.total).toBeCloseTo(15);
  });
  it('flags gaps', () => {
    const m = monthTotals(rows('2026-11-01', 30, ['2026-11-03', '2026-11-04']), 'pcpn');
    expect(m[0]).toMatchObject({ reported: 28, days: 30 });
    expect(m[0]!.total).toBeCloseTo(1.4);
  });
  it('a full calendar year only', () => {
    const r = rows('2025-01-01', 365 + 40);
    const y = fullYearTotal(r, 'pcpn', 2025)!;
    // 2025 has 186 odd days of the month (7 months of 31 → 16 each, 4 of 30 → 15, February 28 → 14).
    expect(y.total).toBeCloseTo(18.6);
    expect(y.normal).toBeCloseTo(365 * 0.05);
    expect(fullYearTotal(r, 'pcpn', 2026)).toBeNull();
    expect(fullYearTotal(rows('2025-01-02', 400), 'pcpn', 2025)).toBeNull();
  });
  it('labels months', () => expect(monthLabel('2026-12')).toBe('Dec 2026'));
});

describe('nearby gauges', () => {
  // Central Park 40.7789, -73.9692; Newark airport 40.6825, -74.1694 (about 14 km WSW).
  const body = {
    data: [
      { meta: { uid: 10, name: 'NY CITY CENTRAL PARK', ll: [-73.9692, 40.7789] }, data: Array.from({ length: 10 }, (_, i) => [i === 9 ? 'M' : '0.20', '1']) },
      { meta: { uid: 11, name: 'NEWARK LIBERTY INTL AP', ll: [-74.1694, 40.6825] }, data: Array.from({ length: 10 }, (_, i) => [i < 3 ? '1.00' : 'T', '0']) },
      { meta: { uid: 12, name: 'GAPPY', ll: [-74.0, 40.7] }, data: Array.from({ length: 10 }, (_, i) => [i % 2 ? 'M' : '0.5']) },
      { meta: { uid: 13, name: 'NO LL' }, data: [['0.1']] },
      { meta: { uid: 14, name: 'STOPPED', ll: [-74.01, 40.71] }, data: Array.from({ length: 10 }, (_, i) => [i < 7 ? '0.1' : 'M']) },
    ],
  };
  it('nearest first, skipping gappy and the main station, with the week and the latest day', () => {
    const g = nearbyGauges(body, 40.7128, -74.006, '2026-12-20');
    expect(g.map((x) => x.uid)).toEqual([10, 11]);
    expect(g[0]!.km).toBeCloseTo(8.0, 0);
    expect(g[0]!.direction).toBe('northeast');
    // Central Park: today (day 9) not in yet, so its week is days 2..8 → 7 × 0.20.
    expect(g[0]).toMatchObject({ weekReported: 7, latest: { date: '2026-12-28', value: 0.2 }, second: { date: '2026-12-29', value: 1 } });
    expect(g[0]!.week).toBeCloseTo(1.4);
    expect(g[1]!.name).toBe('Newark Liberty International Airport');
    expect(g[1]!.direction).toBe('west');
    expect(g[1]!.week).toBe(0);
    expect(nearbyGauges(body, 40.7128, -74.006, '2026-12-20', { skipUid: 10 }).map((x) => x.uid)).toEqual([11]);
    expect(nearbyGauges({}, 0, 0, '2026-12-20')).toEqual([]);
  });
  it('directions', () => {
    expect(directionWord(40, -74, 41, -74)).toBe('north');
    expect(directionWord(40, -74, 40, -75)).toBe('west');
    expect(directionWord(40, -74, 39.3, -73.1)).toBe('southeast');
  });
});
