import { describe, expect, it } from 'vitest';
import { MILESTONES, onThisDay, parseQuakeHistory } from '../src/history/onThisDay';

describe('on this day', () => {
  it('has well-formed, unique entries in date order', () => {
    for (const m of MILESTONES) {
      expect(m.date).toMatch(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
      expect(m.year).toBeGreaterThan(1500);
      expect(m.text.length).toBeLessThan(200);
      if (m.link) expect(m.link).toMatch(/^\/[a-z-]+$/);
    }
    const keys = MILESTONES.map((m) => `${m.date}${m.year}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect([...MILESTONES].map((m) => m.date)).toEqual([...MILESTONES].map((m) => m.date).sort());
  });
  it('finds the Moon landing and the biggest earthquakes on a date', () => {
    const quakes = parseQuakeHistory({
      quakes: [
        { id: 'a', t: '2004-12-26T00:58:53Z', m: 9.1, p: 'Sumatra' },
        { id: 'b', t: '1960-05-22T19:11:20Z', m: 9.5, p: 'Chile' },
        { id: 'c', t: '2011-12-26T01:00:00Z', m: 7.0, p: 'Elsewhere' },
        { bad: true },
      ],
    });
    expect(onThisDay(7, 20).milestones.map((m) => m.year)).toEqual([1969, 1976]);
    expect(onThisDay(12, 26, quakes).quakes.map((q) => q.id)).toEqual(['a', 'c']);
    expect(onThisDay(2, 30, quakes)).toEqual({ milestones: [], quakes: [] });
  });
});
