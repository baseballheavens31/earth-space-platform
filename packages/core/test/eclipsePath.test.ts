import { describe, expect, it } from 'vitest';
import { solarEclipsePath } from '../src/astronomy/eclipsePath';
import { upcomingSolarEclipses } from '../src/astronomy/eclipses';

const eclipse = (from: string) => upcomingSolarEclipses(new Date(from), 1)[0]!;

/** Is the point between the path limits? Uses the limit points nearest in longitude. */
function inPath(p: NonNullable<ReturnType<typeof solarEclipsePath>>, lat: number, lon: number): boolean {
  const near = (line: [number, number][]) => line.reduce((a, b) => (Math.abs(b[0] - lon) < Math.abs(a[0] - lon) ? b : a));
  const n = near(p.north)[1];
  const s = near(p.south)[1];
  return lat < Math.max(n, s) && lat > Math.min(n, s);
}

describe('solar eclipse paths', () => {
  it('match NASA path widths at greatest eclipse to within 10 km', () => {
    // NASA: 8 Apr 2024 198 km, 2 Aug 2027 258 km, 6 Feb 2027 282 km (annular), 22 Jul 2028 230 km.
    const cases: [string, number][] = [
      ['2024-04-01', 198],
      ['2027-07-30', 258],
      ['2027-02-01', 282],
      ['2028-07-20', 230],
    ];
    for (const [from, km] of cases) expect(Math.abs(solarEclipsePath(eclipse(from).peak)!.widthKm - km)).toBeLessThan(10);
  });
  it('puts Dallas, Indianapolis and Cleveland inside the 2024 path and Chicago and Houston outside', () => {
    const p = solarEclipsePath(eclipse('2024-04-01').peak)!;
    expect(inPath(p, 32.78, -96.8)).toBe(true);
    expect(inPath(p, 39.77, -86.16)).toBe(true);
    expect(inPath(p, 41.5, -81.69)).toBe(true);
    expect(inPath(p, 41.88, -87.63)).toBe(false);
    expect(inPath(p, 29.76, -95.37)).toBe(false);
  });
  it('puts Luxor inside the 2027 path and Cairo outside', () => {
    const p = solarEclipsePath(eclipse('2027-07-30').peak)!;
    expect(inPath(p, 25.69, 32.64)).toBe(true);
    expect(inPath(p, 30.04, 31.24)).toBe(false);
  });
  it('has no path for a partial eclipse', () => {
    expect(solarEclipsePath(eclipse('2025-03-25').peak)).toBeNull();
  });
  it('keeps longitudes continuous', () => {
    const p = solarEclipsePath(eclipse('2027-07-30').peak)!;
    for (let i = 1; i < p.centre.length; i += 1) expect(Math.abs(p.centre[i]![0] - p.centre[i - 1]![0])).toBeLessThan(30);
  });
});
