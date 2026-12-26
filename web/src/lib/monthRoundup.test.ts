import { describe, expect, it } from 'vitest';
import { monthBounds, monthRoutes, monthStatus, monthTemperature, ordinal, parseYm, shiftMonth, ymOf } from './monthRoundup';

describe('month roundup', () => {
  it('parses and shifts months', () => {
    expect(parseYm('2027-01')).toEqual({ year: 2027, month: 1 });
    expect(parseYm('2027-13')).toBeNull();
    expect(parseYm('27-01')).toBeNull();
    expect(ymOf(shiftMonth({ year: 2027, month: 1 }, -1))).toBe('2026-12');
    expect(ymOf(shiftMonth({ year: 2026, month: 12 }, 1))).toBe('2027-01');
    expect(monthBounds({ year: 2027, month: 2 }).map((d) => d.toISOString().slice(0, 10))).toEqual(['2027-02-01', '2027-03-01']);
  });
  it('knows past, current and future months', () => {
    const now = new Date('2026-12-26T12:00:00Z');
    expect(monthStatus({ year: 2026, month: 11 }, now)).toBe('past');
    expect(monthStatus({ year: 2026, month: 12 }, now)).toBe('current');
    expect(monthStatus({ year: 2027, month: 1 }, now)).toBe('future');
  });
  it('prerenders the last 12 months, this one and the next', () => {
    const r = monthRoutes(new Date('2026-12-26T12:00:00Z'));
    expect(r).toHaveLength(15);
    expect(r[0]!.path).toBe('/month/2025-12');
    expect(r[13]!.path).toBe('/month/2027-01');
    expect(r[14]).toMatchObject({ path: '/month', canonical: '/month/2026-12' });
    for (const x of r) {
      expect(x.title.length).toBeLessThanOrEqual(65);
      expect(x.description.length).toBeGreaterThanOrEqual(70);
      expect(x.description.length).toBeLessThanOrEqual(165);
    }
  });
  it('ranks a month among the same month of every year', () => {
    const months = [];
    for (let y = 1850; y <= 2026; y++) for (let m = 1; m <= 12; m++) months.push({ year: y, month: m, anomaly: (y - 1850) / 100 + (y === 2020 && m === 11 ? 5 : 0) });
    const t = monthTemperature(months, { year: 2026, month: 11 })!;
    expect(t.rank).toBe(2);
    expect(t.of).toBe(177);
    expect(monthTemperature(months, { year: 2027, month: 1 })).toBeNull();
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st']);
  });
});
