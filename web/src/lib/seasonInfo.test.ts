import { describe, expect, it } from 'vitest';
import { astronomicalSeason, dayLengthHours, declination, meteorologicalSeason, noonAltitude } from './seasonInfo';

describe('season info', () => {
  it('knows the astronomical season in each hemisphere', () => {
    const now = new Date('2026-12-30T12:00:00Z');
    const n = astronomicalSeason(now, 40);
    expect(n.name).toBe('winter');
    expect(n.start.toISOString().slice(0, 10)).toBe('2026-12-21');
    expect(n.end.toISOString().slice(0, 10)).toBe('2027-03-20');
    expect(astronomicalSeason(now, -33).name).toBe('summer');
    expect(astronomicalSeason(new Date('2027-07-01T00:00:00Z'), 51).name).toBe('summer');
  });
  it('knows the meteorological season', () => {
    expect(meteorologicalSeason(12, 40)).toBe('winter');
    expect(meteorologicalSeason(3, 40)).toBe('spring');
    expect(meteorologicalSeason(1, -33)).toBe('summer');
    expect(meteorologicalSeason(10, -33)).toBe('spring');
  });
  it('approximates declination and day length', () => {
    expect(declination(172)).toBeGreaterThan(23);
    expect(declination(355)).toBeLessThan(-23);
    expect(dayLengthHours(0, 80)).toBeGreaterThan(12);
    expect(dayLengthHours(0, 80)).toBeLessThan(12.2);
    expect(dayLengthHours(51.5, 172)).toBeGreaterThan(16.3); // London midsummer, about 16 h 38 min
    expect(dayLengthHours(51.5, 172)).toBeLessThan(16.9);
    expect(dayLengthHours(78, 355)).toBe(0);
    expect(dayLengthHours(78, 172)).toBe(24);
    expect(noonAltitude(51.5, 23.44)).toBeCloseTo(61.94, 2);
  });
});
