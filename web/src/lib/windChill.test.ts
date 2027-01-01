import { describe, expect, it } from 'vitest';
import {
  CHART_C,
  CHART_F,
  CHART_KMH,
  CHART_MPH,
  MPH_TO_KMH,
  fToC,
  frostbiteBand,
  frostbiteMinutes,
  windChillC,
  windChillF,
} from './windChill';

const band = (tF: number, mph: number) => frostbiteBand(fToC(tF), mph * MPH_TO_KMH);

describe('wind chill (NWS chart)', () => {
  it('matches published chart values', () => {
    // Values printed on the NWS wind chill chart (effective 11/01/01).
    const chart: [number, number, number][] = [
      [0, 15, -19],
      [-10, 30, -39],
      [40, 5, 36],
      [-45, 60, -98],
      [20, 20, 4],
      [-45, 5, -63],
      [30, 10, 21],
      [-20, 25, -51],
    ];
    for (const [t, v, wc] of chart) expect(Math.round(windChillF(t, v)!)).toBe(wc);
  });
  it('metric formula agrees with the °F one', () => {
    for (const t of [40, 0, -30]) for (const v of [5, 25, 60]) {
      expect(windChillC(fToC(t), v * MPH_TO_KMH)! * 1.8 + 32).toBeCloseTo(windChillF(t, v)!, 0);
    }
  });
  it('is only defined at 50 °F or colder with wind above 3 mph', () => {
    expect(windChillF(50, 10)).not.toBeNull();
    expect(windChillF(50.1, 10)).toBeNull();
    expect(windChillF(20, 3)).toBeNull();
    expect(windChillF(20, 3.1)).not.toBeNull();
    expect(windChillC(10, 20)).not.toBeNull();
    expect(windChillC(10.1, 20)).toBeNull();
    expect(windChillC(-10, 4.8)).toBeNull();
    expect(windChillF(Number.NaN, 10)).toBeNull();
  });
});

describe('frostbite bands', () => {
  it('0 °F at 15 mph is in the 30 minute band, as the NWS says', () => {
    const t = frostbiteMinutes(fToC(0), 15 * MPH_TO_KMH)!;
    expect(t).toBeGreaterThan(10);
    expect(t).toBeLessThanOrEqual(30);
    expect(band(0, 15)).toBe(30);
  });
  it('band edges', () => {
    // 5 mph: 5 °F (wind chill -5) is not yet a band, 0 °F (-11) is 30 min (about 26 min).
    expect(band(5, 5)).toBeNull();
    expect(band(0, 5)).toBe(30);
    expect(band(-30, 5)).toBe(10);
    expect(band(-40, 5)).toBe(5);
    // -10 °F at 30 mph (wind chill -39): about 9 minutes, the 10 minute band.
    expect(frostbiteMinutes(fToC(-10), 30 * MPH_TO_KMH)).toBeCloseTo(9.24, 1);
    expect(band(-10, 30)).toBe(10);
    expect(band(-5, 30)).toBe(30);
    // -25 °F at 40 mph (wind chill -64): under 5 minutes; the 5 minute band starts at -20 °F (-57).
    expect(band(-25, 40)).toBe(5);
    expect(band(-15, 40)).toBe(10);
    expect(band(-20, 40)).toBe(5);
    // Exactly at the edges of the fit.
    const edge = (min: number) => -4.8 - (min / (-24.5 * (0.667 * 30 + 4.8) + 2111)) ** (-1 / 1.668);
    expect(frostbiteBand(edge(30) + 0.01, 30)).toBeNull();
    expect(frostbiteBand(edge(30) - 0.01, 30)).toBe(30);
    expect(frostbiteBand(edge(10) - 0.01, 30)).toBe(10);
    expect(frostbiteBand(edge(5) - 0.01, 30)).toBe(5);
  });
  it('colder or windier never takes longer', () => {
    for (const v of CHART_MPH)
      for (let i = 1; i < CHART_F.length; i++) {
        const a = frostbiteMinutes(fToC(CHART_F[i - 1]!), v * MPH_TO_KMH);
        const b = frostbiteMinutes(fToC(CHART_F[i]!), v * MPH_TO_KMH);
        if (a != null) expect(b!).toBeLessThan(a);
      }
    expect(frostbiteMinutes(-20, 120)).toBeCloseTo(frostbiteMinutes(-20, 60 * MPH_TO_KMH)!, 6);
  });
  it('no frostbite without wind chill or above -4.8 °C', () => {
    expect(frostbiteMinutes(-4, 40)).toBeNull();
    expect(frostbiteMinutes(-30, 3)).toBeNull();
    expect(band(40, 60)).toBeNull();
  });
  it('chart axes', () => {
    expect(CHART_F[0]).toBe(40);
    expect(CHART_F.at(-1)).toBe(-45);
    expect(CHART_MPH).toEqual([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]);
    expect(CHART_C.at(-1)).toBe(-45);
    expect(CHART_KMH.at(-1)).toBe(100);
  });
});
