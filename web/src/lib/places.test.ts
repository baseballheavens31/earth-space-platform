import { describe, expect, it } from 'vitest';
import { formatClock, placeForTimeZone, startOfLocalDay } from './places';

describe('places and local time', () => {
  it('finds local midnight in another time zone, across DST and the date line', () => {
    const at = new Date('2026-12-16T03:30:00Z'); // 22:30 on 15 Dec in New York, 12:30 on 16 Dec in Tokyo
    expect(startOfLocalDay(at, 'America/New_York').toISOString()).toBe('2026-12-15T05:00:00.000Z');
    expect(startOfLocalDay(at, 'Asia/Tokyo').toISOString()).toBe('2026-12-15T15:00:00.000Z');
    expect(startOfLocalDay(new Date('2026-07-01T12:00:00Z'), 'America/New_York').toISOString()).toBe('2026-07-01T04:00:00.000Z');
  });
  it('formats in the place time zone and matches presets by zone', () => {
    expect(formatClock(new Date('2026-12-16T12:13:00Z'), 'America/New_York')).toBe('7:13 AM');
    expect(formatClock(null, 'UTC')).toBe('none');
    expect(placeForTimeZone('Europe/London')?.name).toBe('London');
    expect(placeForTimeZone('Mars/Olympus')).toBeNull();
  });
});
