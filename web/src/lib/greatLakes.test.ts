import { describe, expect, it } from 'vitest';
import type { MonthLevel } from './batch2';
import { FT_TO_M, monthChange, rankForMonth, rankWords } from './greatLakes';

// Synthetic record: each month 0.1 ft above the one before, plus 0.01 ft a year of slow rise.
function record(endYear: number, endMonth: number): MonthLevel[] {
  const rows: MonthLevel[] = [];
  for (let y = 1991; y <= endYear; y++)
    for (let m = 1; m <= 12; m++) {
      if (y === endYear && m > endMonth) break;
      rows.push({ year: y, month: m, ft: 600 + 0.1 * m + 0.01 * (y - 1991) });
    }
  return rows;
}

describe('monthChange', () => {
  it('gives this month minus last month and the 1991-2020 average of the same step', () => {
    const rows = record(2026, 11);
    // Make November 2026 rise 0.5 ft instead of 0.1.
    rows[rows.length - 1] = { ...rows[rows.length - 1]!, ft: rows[rows.length - 2]!.ft + 0.5 };
    const c = monthChange(rows)!;
    expect(c.prev).toMatchObject({ year: 2026, month: 10 });
    expect(c.changeFt).toBeCloseTo(0.5, 6);
    expect(c.usualFt).toBeCloseTo(0.1, 6);
  });
  it('crosses the year boundary for January', () => {
    const c = monthChange(record(2026, 1))!;
    expect(c.prev).toMatchObject({ year: 2025, month: 12 });
    // January 600.1 + 0.35 against December 601.2 + 0.34.
    expect(c.changeFt).toBeCloseTo(-1.09, 6);
    expect(c.usualFt).toBeCloseTo(-1.09, 6);
  });
  it('needs last month and enough years', () => {
    const rows = record(2026, 11).filter((r) => !(r.year === 2026 && r.month === 10));
    expect(monthChange(rows)).toBeNull();
    expect(monthChange(record(2000, 5))!.usualFt).toBeNull();
    expect(monthChange([])).toBeNull();
  });
});

describe('rankForMonth', () => {
  it('ranks the latest month among the same month in every year', () => {
    // Steady rise: November 2026 is the highest of 36 Novembers since 1991.
    expect(rankForMonth(record(2026, 11))).toEqual({ rank: 1, of: 36, since: 1991 });
    const low = record(2026, 11);
    low[low.length - 1] = { ...low[low.length - 1]!, ft: 590 };
    expect(rankForMonth(low)).toEqual({ rank: 36, of: 36, since: 1991 });
    const mid = record(2026, 11);
    // Between the 2010 (601.29) and 2011 (601.30) Novembers: 2011-2025, 15 years, are higher.
    mid[mid.length - 1] = { ...mid[mid.length - 1]!, ft: 601.295 };
    expect(rankForMonth(mid)!.rank).toBe(16);
  });
});

describe('rankWords', () => {
  it('names the nearer end', () => {
    expect(rankWords(1, 36)).toBe('highest');
    expect(rankWords(2, 36)).toBe('2nd highest');
    expect(rankWords(3, 36)).toBe('3rd highest');
    expect(rankWords(11, 36)).toBe('11th highest');
    expect(rankWords(36, 36)).toBe('lowest');
    expect(rankWords(35, 36)).toBe('2nd lowest');
    expect(rankWords(14, 36)).toBe('14th highest');
    expect(rankWords(78, 100)).toBe('23rd lowest');
    expect(rankWords(21, 36)).toBe('16th lowest');
  });
  it('converts feet to metres', () => {
    expect(601.5 * FT_TO_M).toBeCloseTo(183.337, 3);
  });
});
