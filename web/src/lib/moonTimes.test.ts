import { describe, expect, it } from 'vitest';
import { compass8, moonMonth } from './moonTimes';

const utcStarts = (y: number, m: number, n: number) => Array.from({ length: n + 1 }, (_, i) => new Date(Date.UTC(y, m - 1, i + 1)));

describe('moonrise and moonset', () => {
  it('finds about one rise and one set a day, inside each day', () => {
    const days = moonMonth(51.48, 0, utcStarts(2027, 1, 31));
    const rises = days.filter((d) => d.rise).length;
    const sets = days.filter((d) => d.set).length;
    // The Moon rises about 50 minutes later each day, so a month has a day or two without one.
    expect(rises).toBeGreaterThanOrEqual(29);
    expect(rises).toBeLessThanOrEqual(31);
    expect(sets).toBeGreaterThanOrEqual(29);
    for (const d of days) {
      if (d.rise) expect(d.rise.getUTCDate()).toBe(d.day);
      if (d.riseAz != null) expect(d.riseAz > 0 && d.riseAz < 180).toBe(true); // rises in the east
      if (d.setAz != null) expect(d.setAz > 180 && d.setAz < 360).toBe(true);
    }
    expect(new Set(days.map((d) => d.phase)).has('Full Moon')).toBe(true);
  });
  it('names compass points', () => {
    expect([0, 44, 91, 180, 250, 359].map(compass8)).toEqual(['N', 'NE', 'E', 'S', 'W', 'N']);
  });
});
