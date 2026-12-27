import { describe, expect, it } from 'vitest';
import { clockChanges, localTimeBefore, offsetMinutes } from './dst';

describe('clock changes', () => {
  it('Europe: last Sunday of March and October at 01:00 UTC', () => {
    const c = clockChanges('Europe/Madrid', 2027);
    expect(c).toHaveLength(2);
    expect(c[0]!.at.toISOString()).toBe('2027-03-28T01:00:00.000Z');
    expect(c[0]!.direction).toBe('forward');
    expect(localTimeBefore(c[0]!)).toEqual({ hours: 2, minutes: 0 });
    expect(c[1]!.at.toISOString()).toBe('2027-10-31T01:00:00.000Z');
    expect(localTimeBefore(c[1]!)).toEqual({ hours: 3, minutes: 0 });
  });
  it('US: second Sunday of March and first Sunday of November', () => {
    const c = clockChanges('America/New_York', 2027);
    expect(c.map((x) => x.at.toISOString())).toEqual(['2027-03-14T07:00:00.000Z', '2027-11-07T06:00:00.000Z']);
  });
  it('southern hemisphere: back in April, forward in October', () => {
    const c = clockChanges('Australia/Sydney', 2027);
    expect(c.map((x) => x.direction)).toEqual(['back', 'forward']);
  });
  it('no changes where there is no daylight saving time', () => {
    expect(clockChanges('Asia/Tokyo', 2027)).toEqual([]);
    expect(clockChanges('America/Sao_Paulo', 2027)).toEqual([]);
    expect(offsetMinutes('Asia/Kolkata', new Date('2027-01-01T00:00:00Z'))).toBe(330);
  });
});
