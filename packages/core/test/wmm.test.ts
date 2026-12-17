import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decimalYear, magneticField } from '../src/geomag/wmm';

// Official WMM2025 test values (NOAA/BGS WMM2025 report), as shipped in geomagnetism 0.2.0 test/values.csv.
const rows = readFileSync(resolve(__dirname, 'recorded/wmm2025-test-values.csv'), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((l) => l.split(',').map(Number));

describe('World Magnetic Model 2025 against the official test values', () => {
  it(`matches all ${rows.length} test points: components within 1 nT, angles within 0.01°`, () => {
    for (const [year, alt, lat, lon, x, y, z, h, f, incl, decl] of rows as number[][]) {
      const m = magneticField(lat!, lon!, alt!, year!);
      const where = `${year} ${alt}km ${lat},${lon}`;
      expect(Math.abs(m.x - x!), `X ${where}`).toBeLessThan(1);
      expect(Math.abs(m.y - y!), `Y ${where}`).toBeLessThan(1);
      expect(Math.abs(m.z - z!), `Z ${where}`).toBeLessThan(1);
      expect(Math.abs(m.h - h!), `H ${where}`).toBeLessThan(1);
      expect(Math.abs(m.f - f!), `F ${where}`).toBeLessThan(1);
      expect(Math.abs(m.inclination - incl!), `I ${where}`).toBeLessThan(0.01);
      expect(Math.abs(m.declination - decl!), `D ${where}`).toBeLessThan(0.01);
    }
  });
  it('converts dates to decimal years', () => {
    expect(decimalYear(new Date('2025-01-01T00:00:00Z'))).toBe(2025);
    expect(decimalYear(new Date('2027-07-02T12:00:00Z'))).toBeCloseTo(2027.5, 2);
  });
});
