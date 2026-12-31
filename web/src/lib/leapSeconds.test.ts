import { describe, expect, it } from 'vitest';
import { gpsMinusUtc, LEAP_TABLE, leapSecondsBetween, taiMinusUtc } from './leapSeconds';

describe('leap-second offsets (IERS Bulletin C)', () => {
  it('has 27 leap seconds taking TAI − UTC from 10 s to 37 s', () => {
    expect(LEAP_TABLE).toHaveLength(27);
    expect(LEAP_TABLE[0]).toMatchObject({ date: '1972-06-30', taiMinusUtc: 11 });
    expect(LEAP_TABLE[0]!.effective.toISOString()).toBe('1972-07-01T00:00:00.000Z');
    expect(LEAP_TABLE.at(-1)).toMatchObject({ date: '2016-12-31', taiMinusUtc: 37 });
    expect(LEAP_TABLE.at(-1)!.effective.toISOString()).toBe('2017-01-01T00:00:00.000Z');
  });
  it('gives known offsets on known dates', () => {
    expect(taiMinusUtc(new Date('1971-12-31T00:00:00Z'))).toBeNull();
    expect(taiMinusUtc(new Date('1972-01-01T00:00:00Z'))).toBe(10);
    // GPS started at TAI − UTC = 19 s, so GPS − UTC was 0
    expect(taiMinusUtc(new Date('1980-01-06T00:00:00Z'))).toBe(19);
    expect(gpsMinusUtc(new Date('1980-01-06T00:00:00Z'))).toBe(0);
    expect(gpsMinusUtc(new Date('1979-12-31T00:00:00Z'))).toBeNull();
    // From 1 January 2009 TAI − UTC was 34 s (Bulletin C 36)
    expect(taiMinusUtc(new Date('2009-01-01T00:00:00Z'))).toBe(34);
    expect(taiMinusUtc(new Date('2008-12-31T23:59:59Z'))).toBe(33);
    // Today: 37 s, and GPS runs 18 s ahead of UTC
    expect(taiMinusUtc(new Date('2026-12-31T12:00:00Z'))).toBe(37);
    expect(gpsMinusUtc(new Date('2026-12-31T12:00:00Z'))).toBe(18);
  });
  it('counts leap seconds in a span', () => {
    expect(leapSecondsBetween(new Date('2000-01-01T00:00:00Z'), new Date('2026-12-31T00:00:00Z'))).toBe(5);
    expect(leapSecondsBetween(new Date('1970-01-01T00:00:00Z'), new Date('2026-12-31T00:00:00Z'))).toBe(27);
    expect(leapSecondsBetween(new Date('2017-01-02T00:00:00Z'), new Date('2026-12-31T00:00:00Z'))).toBe(0);
  });
});
