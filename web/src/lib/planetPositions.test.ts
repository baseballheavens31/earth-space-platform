import { describe, expect, it } from 'vitest';
import { fmtDec, fmtRa, planetPositions } from './planetPositions';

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
  it('formats coordinates', () => {
    expect(fmtRa(5.5667)).toBe('5h 34m');
    expect(fmtRa(23.999)).toBe('0h 00m');
    expect(fmtDec(22.0167)).toBe('+22° 01′');
    expect(fmtDec(-5.5)).toBe('−5° 30′');
  });
});
