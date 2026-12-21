import { describe, expect, it } from 'vitest';
import raw from '../data/plates.json';
import { drawableRing, nearestBoundary, plateAt, plateName, type PlatesData } from './plates';

const data = raw as unknown as PlatesData;

describe('tectonic plates', () => {
  it('puts places on the right plate', () => {
    expect(plateAt(data, 51.5, -0.12)?.code).toBe('EU'); // London
    expect(plateAt(data, 40.7, -74.0)?.code).toBe('NA'); // New York
    expect(plateAt(data, 34.05, -118.6)?.code).toBe('PA'); // Malibu, west of the San Andreas
    expect(plateAt(data, -33.9, 151.2)?.code).toBe('AU'); // Sydney
    expect(plateAt(data, 21.3, -157.8)?.code).toBe('PA'); // Honolulu
  });
  it('finds the San Andreas as a sliding boundary near San Francisco, moving about 4–5 cm a year', () => {
    const n = nearestBoundary(data, 37.77, -122.42)!;
    expect(n.km).toBeLessThan(60);
    expect(n.b.pair).toMatch(/PA-NA|NA-PA/);
    expect(n.b.cls).toBe('CTF');
    expect(n.b.mm).toBeGreaterThan(35);
    expect(n.b.mm).toBeLessThan(55);
  });
  it('finds the Mid-Atlantic Ridge near Iceland spreading', () => {
    const n = nearestBoundary(data, 64.1, -21.9)!;
    expect(['OSR', 'CRB']).toContain(n.b.cls);
    expect(plateName(data, 'EU')).toBe('Eurasia');
  });
});

describe('drawing plates across the date line', () => {
  it('never jumps more than 180° between points, and closes polar plates through the pole', () => {
    for (const p of data.plates)
      for (const r of p.rings) {
        const d = drawableRing(r);
        for (let i = 1; i < d.length; i++) {
          const alongPole = Math.abs(d[i]![1]) === 85 && Math.abs(d[i - 1]![1]) === 85; // the closing edge through the pole
          if (!alongPole) expect(Math.abs(d[i]![0] - d[i - 1]![0])).toBeLessThanOrEqual(180);
        }
      }
    const na = drawableRing(data.plates.find((p) => p.code === 'NA')!.rings[0]!);
    expect(na.some(([, lat]) => lat === 85)).toBe(true);
  });
  it('boundary lines are continuous too', () => {
    for (const b of data.bounds) for (let i = 1; i < b.pts.length; i++) expect(Math.abs(b.pts[i]![0] - b.pts[i - 1]![0])).toBeLessThanOrEqual(180);
  });
});
