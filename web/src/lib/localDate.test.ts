import { describe, expect, it } from 'vitest';
import { daysInMonth, localMidnight, parseMonth, shiftMonth, tzOffsetMin } from './localDate';

describe('local dates', () => {
  it('finds local midnight in zones east and west of UTC, across DST', () => {
    expect(localMidnight(2027, 1, 1, 'America/New_York').toISOString()).toBe('2027-01-01T05:00:00.000Z');
    expect(localMidnight(2027, 1, 1, 'Pacific/Auckland').toISOString()).toBe('2026-12-31T11:00:00.000Z');
    expect(localMidnight(2027, 3, 14, 'America/New_York').toISOString()).toBe('2027-03-14T05:00:00.000Z');
    expect(localMidnight(2027, 3, 15, 'America/New_York').toISOString()).toBe('2027-03-15T04:00:00.000Z');
    expect(localMidnight(2027, 6, 1, null).toISOString()).toBe('2027-06-01T00:00:00.000Z');
  });
  it('reads offsets', () => {
    expect(tzOffsetMin(new Date('2027-01-15T12:00:00Z'), 'Asia/Kolkata')).toBe(330);
  });
  it('handles months', () => {
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(parseMonth('2027-13')).toBeNull();
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
  });
});
