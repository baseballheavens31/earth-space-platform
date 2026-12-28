import { describe, expect, it } from 'vitest';
import { atHour, cloudOdds, daysUntil, skyView, windowDates } from './eclipseLocal';

describe('skyView', () => {
  it('puts the Moon over the Sun at Luxor during the 2 August 2027 totality', () => {
    // Luxor is close to the point of greatest eclipse (25.5° N, 33.2° E, 10:07 UT).
    const v = skyView(25.69, 32.64, new Date('2027-08-02T10:07:00Z'));
    expect(v.alt).toBeGreaterThan(75);
    expect(v.moonR).toBeGreaterThan(v.sunR);
    expect(Math.hypot(v.dx, v.dy)).toBeLessThan(v.moonR - v.sunR + 0.01);
  });
  it('leaves part of the Sun uncovered from Paris', () => {
    const v = skyView(48.86, 2.35, new Date('2027-08-02T09:15:00Z'));
    const d = Math.hypot(v.dx, v.dy);
    expect(d).toBeGreaterThan(v.moonR - v.sunR);
    expect(d).toBeLessThan(v.moonR + v.sunR);
    expect(v.sunR).toBeGreaterThan(0.25);
    expect(v.sunR).toBeLessThan(0.28);
  });
});

describe('cloud history', () => {
  it('builds a week around the date, crossing a month end', () => {
    expect(windowDates(2020, 8, 2)).toEqual({ start: '2020-07-30', end: '2020-08-05' });
  });
  it('keeps one value per day at the given hour', () => {
    const times = ['2020-08-01T09:00', '2020-08-01T10:00', '2020-08-02T10:00', '2020-08-03T10:00'];
    expect(atHour(times, [90, 10, null, 80], 10)).toEqual([10, 80]);
  });
  it('splits into clear, partly and cloudy', () => {
    expect(cloudOdds([0, 20, 50, 80, 100])).toEqual({ n: 5, clear: 0.4, partly: 0.2, cloudy: 0.4 });
    expect(cloudOdds([])).toBeNull();
  });
  it('counts whole days left', () => {
    expect(daysUntil(new Date('2027-08-02T10:00Z'), new Date('2027-07-31T12:00Z'))).toBe(2);
    expect(daysUntil(new Date('2020-01-01'), new Date('2027-01-01'))).toBe(0);
  });
});
