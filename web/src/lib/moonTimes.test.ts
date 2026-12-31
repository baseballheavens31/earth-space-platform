import { describe, expect, it } from 'vitest';
import { compass8, moonMonth, moonNext } from './moonTimes';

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

describe('moon next and highest', () => {
  it('rises, then is highest, then sets, over a month of starting times in New York', () => {
    for (let d = 0; d < 30; d++) {
      const now = new Date(Date.UTC(2027, 0, 1 + d, 15));
      const n = moonNext(40.71, -74.0, now);
      if (!n.up) {
        expect(n.rise).not.toBeNull();
        expect(n.rise!.getTime()).toBeGreaterThan(now.getTime());
      }
      const start = (n.rise ?? now).getTime();
      if (n.high) {
        expect(n.high.at.getTime()).toBeGreaterThanOrEqual(start);
        if (n.set) expect(n.high.at.getTime()).toBeLessThan(n.set.getTime());
        expect(n.high.alt).toBeGreaterThan(0);
        expect(n.high.alt).toBeLessThanOrEqual(90 - 40.71 + 29);
      }
    }
  });
  it('each day has at most one highest moment, inside the day', () => {
    const starts = Array.from({ length: 32 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i, 5)));
    for (const r of moonMonth(40.71, -74.0, starts)) {
      if (r.high) {
        expect(r.high.getTime()).toBeGreaterThanOrEqual(r.start.getTime());
        expect(r.high.getTime()).toBeLessThan(r.start.getTime() + 86_400_000);
      }
    }
  });
});
