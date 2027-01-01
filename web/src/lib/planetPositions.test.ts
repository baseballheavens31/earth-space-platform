import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { fmtDec, fmtLon, fmtRa, planetPositions } from './planetPositions';

describe('planet positions', () => {
  it('works out constellation, coordinates and morning or evening sky', () => {
    const d = new Date('2027-01-15T00:00:00Z');
    const p = planetPositions(d, 51.5, -0.1, new Date('2027-01-14T23:00:00Z'));
    expect(p).toHaveLength(7);
    for (const x of p) {
      expect(x.raHours).toBeGreaterThanOrEqual(0);
      expect(x.raHours).toBeLessThan(24);
      expect(Math.abs(x.decDeg)).toBeLessThan(30);
      expect(x.constellation.length).toBeGreaterThan(2);
      expect(x.elongationDeg).toBeGreaterThanOrEqual(0);
      expect(x.elongationDeg).toBeLessThanOrEqual(180);
    }
    const venus = p.find((x) => x.name === 'Venus')!;
    expect(venus.elongationDeg).toBeLessThan(48);
    expect(venus.magnitude).toBeLessThan(-3);
  });
  it('gives ecliptic longitude: 180° from the Sun at opposition', () => {
    // Mars reaches opposition on 19 February 2027 (astronomy calendars, e.g. in-the-sky.org): opposite the Sun in ecliptic longitude.
    const d = A.SearchRelativeLongitude(A.Body.Mars, 0, new Date('2027-01-01T00:00:00Z')).date;
    expect(d.toISOString().slice(0, 10)).toBe('2027-02-19');
    const mars = planetPositions(d, 0, 0, d).find((x) => x.name === 'Mars')!;
    const sun = A.SunPosition(d).elon;
    const diff = (((mars.eclLonDeg - sun) % 360) + 360) % 360;
    expect(diff).toBeGreaterThan(179.9);
    expect(diff).toBeLessThan(180.1);
    // Sun near 330° on 19 Feb, so Mars near 150° (Leo).
    expect(mars.eclLonDeg).toBeGreaterThan(148);
    expect(mars.eclLonDeg).toBeLessThan(152);
  });
  it('formats coordinates', () => {
    expect(fmtLon(128.2333)).toBe('128° 14′');
    expect(fmtLon(359.999)).toBe('0° 00′');
    expect(fmtRa(5.5667)).toBe('5h 34m');
    expect(fmtRa(23.999)).toBe('0h 00m');
    expect(fmtDec(22.0167)).toBe('+22° 01′');
    expect(fmtDec(-5.5)).toBe('−5° 30′');
  });
});
