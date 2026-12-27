import { describe, expect, it } from 'vitest';
import { bowAt, rainbowHours, sunAt } from './rainbow';

const hourly = (n: number, f: (i: number) => [number, number, number, number]) => {
  const h = {
    time: [] as string[],
    showers: [] as number[],
    precipitation: [] as number[],
    precipitation_probability: [] as number[],
    direct_radiation: [] as number[],
  };
  for (let i = 0; i < n; i++) {
    const [sh, pr, prob, rad] = f(i);
    h.time.push(`2027-04-20T${String(i).padStart(2, '0')}:00`);
    h.showers.push(sh);
    h.precipitation.push(pr);
    h.precipitation_probability.push(prob);
    h.direct_radiation.push(rad);
  }
  return h;
};

describe('rainbow chance', () => {
  it('only low, sunny hours with showers around count', () => {
    // London, UTC+1 in April: the sun is above 42° around midday and below the horizon at night.
    const hrs = rainbowHours(
      51.5,
      -0.13,
      hourly(24, () => [0.3, 0.2, 50, 300]),
      3600,
    );
    const hours = hrs.map((r) => Number(r.time.slice(11, 13)));
    expect(hours.length).toBeGreaterThan(4);
    expect(hours.every((x) => (x >= 6 && x <= 11) || (x >= 16 && x <= 20))).toBe(true);
    expect(hrs.every((r) => r.strong)).toBe(true);
  });
  it('no sun, or pouring where you are, means no rainbow', () => {
    expect(
      rainbowHours(
        51.5,
        -0.13,
        hourly(24, () => [0.5, 0.5, 80, 20]),
        3600,
      ),
    ).toHaveLength(0);
    expect(
      rainbowHours(
        51.5,
        -0.13,
        hourly(24, () => [3, 3, 90, 300]),
        3600,
      ),
    ).toHaveLength(0);
  });
  it('the bow stands opposite the sun', () => {
    expect(bowAt(10, 270)).toEqual({ az: 90, topAlt: 32 });
    expect(sunAt(0, 0, new Date(Date.UTC(2027, 2, 20, 12))).alt).toBeGreaterThan(85);
  });
});
