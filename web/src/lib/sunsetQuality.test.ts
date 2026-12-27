import { describe, expect, it } from 'vitest';
import { rateSunset, sunsetDays } from './sunsetQuality';

describe('sunset colour rule', () => {
  it('rates the classic cases', () => {
    expect(rateSunset({ low: 5, mid: 40, high: 50, rain: 0 })).toEqual({ level: 'great', reason: 'canvas' });
    expect(rateSunset({ low: 90, mid: 40, high: 50, rain: 0 }).reason).toBe('lowDeck');
    expect(rateSunset({ low: 0, mid: 0, high: 0, rain: 0 }).reason).toBe('clear');
    expect(rateSunset({ low: 10, mid: 30, high: 30, rain: 2 }).reason).toBe('rain');
    expect(rateSunset({ low: 50, mid: 90, high: 100, rain: 0 })).toEqual({ level: 'good', reason: 'someCloud' });
    expect(rateSunset({ low: 65, mid: 0, high: 5, rain: 0 })).toEqual({ level: 'fair', reason: 'mixed' });
  });
  it('uses the hour nearest sunset', () => {
    const hourly = {
      time: ['2027-04-20T18:00', '2027-04-20T19:00', '2027-04-20T20:00'],
      cloud_cover_low: [90, 0, 90],
      cloud_cover_mid: [0, 50, 0],
      cloud_cover_high: [0, 50, 0],
      precipitation: [0, 0, 0],
    };
    const d = sunsetDays({ time: ['2027-04-20'], sunset: ['2027-04-20T18:41'] }, hourly);
    expect(d).toHaveLength(1);
    expect(d[0]!.level).toBe('great');
  });
});
