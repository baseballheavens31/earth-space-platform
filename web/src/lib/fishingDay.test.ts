import { describe, expect, it } from 'vitest';
import { markNearSun, rateDay } from './fishingDay';

const at = (h: number, m = 0) => new Date(Date.UTC(2027, 0, 15, h, m));
const period = (kind: 'major' | 'minor', from: Date, to: Date) => ({ kind, why: 'Moon overhead', start: from, end: to });

describe('fishing day', () => {
  it('marks a period touching the half hour around sunrise, and not one two hours later', () => {
    const p = markNearSun([period('minor', at(6, 0), at(7, 0)), period('major', at(9, 0), at(11, 0))], at(7, 20), at(17, 0));
    expect(p.map((x) => x.nearSun)).toEqual(['sunrise', null]);
  });
  it('marks sunset too', () => {
    expect(markNearSun([period('major', at(16, 0), at(18, 0))], at(7, 20), at(17, 0))[0]!.nearSun).toBe('sunset');
  });
  it('rates by distance from new or full Moon and lifts a day with a period at sunrise or sunset', () => {
    expect(rateDay(0.02, [])).toBe('Best');
    expect(rateDay(0.8, [])).toBe('Good');
    expect(rateDay(0.5, [])).toBe('Poor');
    expect(rateDay(0.35, [])).toBe('Average');
    const peak = markNearSun([period('minor', at(6, 30), at(7, 30))], at(7, 0), null);
    expect(rateDay(0.5, peak)).toBe('Average');
    expect(rateDay(0.99, peak)).toBe('Best');
  });
});
