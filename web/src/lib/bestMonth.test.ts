import { describe, expect, it } from 'vitest';
import { bestMonths, monthlyWeather, monthScore } from './bestMonth';

describe('best month to visit', () => {
  it('scores comfort', () => {
    expect(monthScore(23, 0, 9, 'mild')).toBe(10);
    expect(monthScore(23, 15, 0, 'mild')).toBe(5);
    expect(monthScore(8, 5, 3, 'mild')).toBeLessThan(monthScore(22, 5, 3, 'mild'));
    expect(monthScore(30, 2, 9, 'warm')).toBeGreaterThan(monthScore(30, 2, 9, 'mild'));
  });
  it('averages by month and picks the best', () => {
    const time: string[] = [],
      hi: number[] = [],
      lo: number[] = [],
      p: number[] = [],
      s: number[] = [];
    for (let m = 1; m <= 12; m++)
      for (let d = 1; d <= 28; d++) {
        time.push(`2020-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
        const summer = m >= 5 && m <= 9;
        hi.push(m === 6 ? 24 : summer ? 30 : 10);
        lo.push(5);
        p.push(d % 4 === 0 ? 3 : 0);
        s.push((summer ? 10 : 4) * 3600);
      }
    const ms = monthlyWeather({ time, temperature_2m_max: hi, temperature_2m_min: lo, precipitation_sum: p, sunshine_duration: s }, 'mild');
    expect(ms[0]!.wetDays).toBeCloseTo(31 / 4, 1);
    expect(bestMonths(ms)).toEqual([6]);
  });
  it('adds rain totals, daylight and muggy days, and scores a cool taste', () => {
    const time = ['2020-07-01', '2020-07-02', '2020-07-03', '2020-07-04'];
    const ms = monthlyWeather(
      {
        time,
        temperature_2m_max: [30, 30, 30, 30],
        temperature_2m_min: [22, 22, 22, 22],
        precipitation_sum: [10, 0, 2, 0],
        sunshine_duration: [36000, 36000, 36000, 36000],
        daylight_duration: [50400, 50400, 50400, 50400],
        dew_point_2m_mean: [20, 18, 12, 14],
      },
      'mild',
    );
    const jul = ms[6]!;
    expect(jul.rain).toBeCloseTo((12 / 4) * 31, 5);
    expect(jul.daylight).toBe(14);
    expect(jul.muggy).toBe(0.5);
    expect(ms[0]!.muggy).toBeNull();
    expect(monthScore(14, 2, 6, 'cool')).toBeGreaterThan(monthScore(14, 2, 6, 'mild'));
  });
});
