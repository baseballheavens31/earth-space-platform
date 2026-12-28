import { describe, expect, it } from 'vitest';
import { sunDay } from '@esi/core/sky';
import { nextSeason, point8, sunAzAlt } from './sunExtras';

describe('sun extras', () => {
  it('the Sun rises north of east in June and south of east in December at London', () => {
    const june = sunDay(51.5, -0.13, new Date(Date.UTC(2027, 5, 21)));
    const dec = sunDay(51.5, -0.13, new Date(Date.UTC(2027, 11, 21)));
    expect(sunAzAlt(51.5, -0.13, june.sunrise!).az).toBeLessThan(60);
    expect(sunAzAlt(51.5, -0.13, dec.sunrise!).az).toBeGreaterThan(120);
    // Noon height at the June solstice: 90 - 51.5 + 23.4 ≈ 62°.
    expect(sunAzAlt(51.5, -0.13, june.solarNoon!).alt).toBeCloseTo(62, 0);
  });
  it('finds the next season', () => {
    const n = nextSeason(new Date(Date.UTC(2026, 11, 28)));
    expect(n.key).toBe('march');
    expect(n.at.getUTCFullYear()).toBe(2027);
    expect(point8(124)).toBe('SE');
  });
});
