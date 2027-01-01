import { describe, expect, it } from 'vitest';
import {
  apsidesAround,
  apsidesForYears,
  apsidesFrom,
  lightSeconds,
  orbitalSpeedKms,
  rangeRateKmh,
  seasonLengths,
  sunDiameterArcmin,
  sunDistanceKm,
  sunlightVsAveragePct,
  yearCurve,
} from './earthSunDistance';

const H = 3_600_000;

describe('Earth-Sun distance', () => {
  it('finds perihelion and aphelion at the published times and distances', () => {
    // thesuntoday.org: perihelion 4 Jan 2025 13:28 UTC, 147,103,686 km; aphelion 3 Jul 2025 19:54 UTC, 152,088,848 km.
    const [p, a] = apsidesFrom(new Date('2024-12-01T00:00Z'), 2);
    expect(p!.kind).toBe('perihelion');
    expect(Math.abs(p!.date.getTime() - Date.parse('2025-01-04T13:28Z'))).toBeLessThan(1.5 * H);
    expect(Math.abs(p!.km - 147_103_686)).toBeLessThan(2_000);
    expect(a!.kind).toBe('aphelion');
    expect(Math.abs(a!.date.getTime() - Date.parse('2025-07-03T19:54Z'))).toBeLessThan(1.5 * H);
    expect(Math.abs(a!.km - 152_088_848)).toBeLessThan(2_000);
    // EarthSky: perihelion about 03 UTC on 3 Jan 2027 at 147,104,592 km.
    const [p27] = apsidesForYears(2027, 2027);
    expect(p27!.date.toISOString().slice(0, 10)).toBe('2027-01-03');
    expect(Math.abs(p27!.km - 147_104_592)).toBeLessThan(2_000);
  });

  it('lists one perihelion and one aphelion per year', () => {
    const list = apsidesForYears(2026, 2035);
    expect(list).toHaveLength(20);
    expect(list.every((x, i) => x.kind === (i % 2 ? 'aphelion' : 'perihelion'))).toBe(true);
    expect(list.every((x) => x.date.getUTCMonth() === (x.kind === 'perihelion' ? 0 : 6))).toBe(true);
  });

  it('knows which side of the orbit a date is on', () => {
    const { before, after } = apsidesAround(new Date('2027-03-01T00:00Z'));
    expect(before.kind).toBe('perihelion');
    expect(after.kind).toBe('aphelion');
    expect(rangeRateKmh(new Date('2027-03-01T00:00Z'))).toBeGreaterThan(0);
    expect(rangeRateKmh(new Date('2027-10-01T00:00Z'))).toBeLessThan(0);
  });

  it('gives the familiar figures: 8 min 20 s of light, about 32 arcminutes, 29-30 km/s', () => {
    const peri = sunDistanceKm(new Date('2025-01-04T13:28Z'));
    const aph = sunDistanceKm(new Date('2025-07-03T19:54Z'));
    expect(lightSeconds(149_597_870.7)).toBeCloseTo(499.0, 0);
    expect(sunDiameterArcmin(peri)).toBeCloseTo(32.5, 1);
    expect(sunDiameterArcmin(aph)).toBeCloseTo(31.5, 1);
    // About 6.9% more sunlight at perihelion than at aphelion.
    expect(((aph / peri) ** 2 - 1) * 100).toBeCloseTo(6.9, 1);
    expect(sunlightVsAveragePct(peri)).toBeCloseTo(3.4, 1);
    expect(orbitalSpeedKms(new Date('2025-01-04T13:28Z'))).toBeCloseTo(30.29, 1);
    expect(orbitalSpeedKms(new Date('2025-07-03T19:54Z'))).toBeCloseTo(29.29, 1);
  });

  it('draws a year with its lowest point in early January', () => {
    const c = yearCurve(2027);
    expect(c).toHaveLength(365);
    const min = c.reduce((m, p) => (p.km < m.km ? p : m));
    expect(new Date(min.t).toISOString().slice(0, 10)).toBe('2027-01-03');
  });

  it('makes northern summer longer than winter', () => {
    // Around 2027: spring ~92.8 d, summer ~93.6 d, autumn ~89.8 d, winter ~89.0 d.
    const s = seasonLengths(2027);
    expect(s.jun).toBeGreaterThan(93.4);
    expect(s.dec).toBeLessThan(89.1);
    expect(s.mar + s.jun + s.sep + s.dec).toBeCloseTo(365.24, 1);
  });
});
