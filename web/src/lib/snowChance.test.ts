import { describe, expect, it } from 'vitest';
import { isoFor, parseMonthDay, snowOdds, snowYear } from './snowChance';

describe('snow chance', () => {
  it('reads the 7 am depth and the day snowfall', () => {
    const y = snowYear(2024, {
      hourly: { time: ['2024-12-25T06:00', '2024-12-25T07:00'], snow_depth: [0.01, 0.04] },
      daily: { snowfall_sum: [1.4] },
    });
    expect(y).toEqual({ year: 2024, depth: 0.04, fell: 1.4 });
  });
  it('counts white years', () => {
    const o = snowOdds([
      { year: 2000, depth: 0.1, fell: 0 },
      { year: 2010, depth: 0.02, fell: 2 },
      { year: 2020, depth: 0.03, fell: null },
      { year: 2021, depth: null, fell: null },
    ]);
    expect(o).toEqual({ years: 3, onGround: 2, fell: 1, lastWhite: 2020 });
  });
  it('dates', () => {
    expect(parseMonthDay('12-25')).toEqual({ month: 12, day: 25 });
    expect(parseMonthDay('02-30')).toBeNull();
    expect(isoFor(2023, 2, 29)).toBe('2023-02-28');
    expect(isoFor(2024, 2, 29)).toBe('2024-02-29');
  });
});
