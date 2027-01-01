import { describe, expect, it } from 'vitest';
import { daysAheadOfNormal, gddBetween, gddByMonth, gddDay, gddRunning, parseTempDays, sameDayIn, type TempDay } from './degreeDays';

describe('growing degree days', () => {
  it('average method (Penn State and MSU Extension examples)', () => {
    // High 80, low 60, base 50: (80 + 60) / 2 − 50 = 20.
    expect(gddDay(80, 60, 50)).toBe(20);
    // A cool day never subtracts.
    expect(gddDay(55, 35, 50)).toBe(0);
    expect(gddDay(60, 40, 32)).toBe(18);
  });
  it('corn 86/50 method caps the high and raises the low', () => {
    // High 95 → 86, low 45 → 50: (86 + 50) / 2 − 50 = 18.
    expect(gddDay(95, 45, 50, 'corn')).toBe(18);
    expect(gddDay(100, 90, 50, 'corn')).toBe(36);
    expect(gddDay(48, 30, 50, 'corn')).toBe(0);
  });
  const rows: TempDay[] = [
    { date: '2026-05-01', high: 70, low: 50, normalHigh: 68, normalLow: 48 },
    { date: '2026-05-02', high: 80, low: 60, normalHigh: 68, normalLow: 48 },
    { date: '2026-05-03', high: null, low: 55, normalHigh: 70, normalLow: 50 },
    { date: '2026-05-04', high: 90, low: 70, normalHigh: 70, normalLow: 50 },
  ];
  it('sums a window, counting missing days', () => {
    const g = gddBetween(rows, '2026-05-01', '2026-05-04', 50, 'average');
    expect(g.total).toBe(10 + 20 + 30);
    expect(g.normal).toBe(8 + 8 + 10 + 10);
    expect(g.days).toBe(4);
    expect(g.reported).toBe(3);
  });
  it('running total and days ahead of normal', () => {
    const run = gddRunning(rows, '2026-05-01', '2026-05-04', 50, 'average');
    expect(run.map((p) => p.total)).toEqual([10, 30, 30, 60]);
    expect(run.at(-1)!.normal).toBe(36);
    // 60 vs a normal of 36: first past 36 only on the last day, so 0 days ahead.
    expect(daysAheadOfNormal(run)).toBe(0);
    // Ten days of 10 GDD against a normal of 5 a day: the normal's 50 was reached on day 5, five days ago.
    const ten = Array.from({ length: 10 }, (_, i) => ({ date: `2026-06-${String(i + 1).padStart(2, '0')}`, total: 10 * (i + 1), normal: 5 * (i + 1) }));
    expect(daysAheadOfNormal(ten)).toBe(5);
    expect(daysAheadOfNormal(ten.map((p) => ({ ...p, total: p.normal!, normal: p.total })))).toBe(-5);
    const behind = gddRunning(rows.map((r) => ({ ...r, high: r.high === null ? null : r.high - 15, low: r.low === null ? null : r.low - 15 })), '2026-05-01', '2026-05-04', 32, 'average');
    expect(daysAheadOfNormal(behind)).toBeLessThanOrEqual(0);
  });
  it('month table and ACIS parsing', () => {
    const m = gddByMonth(rows, 2026, 50, 'average');
    // 3 of 4 days reported is under the 80% needed.
    expect(m[4]!.total).toBeNull();
    expect(m[4]!.normal).toBe(36);
    expect(gddByMonth(rows.filter((r) => r.high !== null), 2026, 50, 'average')[4]!.total).toBe(60);
    expect(m[0]!.total).toBeNull();
    expect(parseTempDays({ data: [['2026-05-01', '70', '50', '68.2', '48.1'], ['2026-05-02', 'M', 'T', '68', '48'], ['bad']] })).toEqual([
      { date: '2026-05-01', high: 70, low: 50, normalHigh: 68.2, normalLow: 48.1 },
      { date: '2026-05-02', high: null, low: 0, normalHigh: 68, normalLow: 48 },
    ]);
    expect(sameDayIn('2028-02-29', 2027)).toBe('2027-02-28');
    expect(sameDayIn('2027-06-15', 2026)).toBe('2026-06-15');
  });
});
