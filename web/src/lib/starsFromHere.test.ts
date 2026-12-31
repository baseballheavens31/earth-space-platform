import { describe, expect, it } from 'vitest';
import sky from '../data/sky.json';
import { brightestStars, combinedMagnitude, skyReach, starTonight, type CatalogueStar } from './starsFromHere';

/** Altitude from the textbook formula: GMST, hour angle, spherical triangle. */
function altitudeByHand(raDeg: number, dec: number, lat: number, lon: number, at: Date): number {
  const jd = at.getTime() / 86_400_000 + 2440587.5;
  const gmst = (280.46061837 + 360.98564736629 * (jd - 2451545)) % 360;
  const ha = ((gmst + lon - raDeg) * Math.PI) / 180;
  const r = Math.PI / 180;
  return Math.asin(Math.sin(lat * r) * Math.sin(dec * r) + Math.cos(lat * r) * Math.cos(dec * r) * Math.cos(ha)) / r;
}

describe('stars from your place', () => {
  it('adds Alpha Centauri A (−0.01) and B (1.35) to about −0.28', () => {
    expect(combinedMagnitude([-0.01, 1.35])).toBeCloseTo(-0.283, 2);
    expect(combinedMagnitude([1, 1])).toBeCloseTo(1 - 2.5 * Math.log10(2), 6);
  });

  it('ranks the 25 brightest with Alpha Centauri third and Toliman not listed twice', () => {
    const top = brightestStars((sky as unknown as { stars: CatalogueStar[] }).stars);
    expect(top).toHaveLength(25);
    expect(top.slice(0, 4).map((s) => s.name)).toEqual(['Sirius', 'Canopus', 'Alpha Centauri', 'Arcturus']);
    expect(top.some((s) => s.name === 'Toliman')).toBe(false);
    expect(top[24]!.name).toBe('Shaula');
  });

  it('knows Canopus never rises from New York but does from Miami, and Capella never sets from London', () => {
    expect(skyReach(-52.7, 40.7).reach).toBe('never');
    const miami = skyReach(-52.7, 25.8);
    expect(miami.reach).toBe('rises');
    expect(miami.maxAlt).toBeCloseTo(11.5, 1);
    expect(skyReach(46.0, 51.5).reach).toBe('always');
    expect(skyReach(-60.8, -33.9).reach).toBe('always'); // Alpha Centauri from Sydney
    expect(skyReach(46.0, -33.9).reach).toBe('rises');
  });

  it('puts Sirius where the textbook formula does on a January evening in New York', () => {
    const at = new Date('2027-01-16T03:00:00Z');
    const t = starTonight(101.287, -16.716, 40.71, -74.01, at);
    expect(t.alt).toBeGreaterThan(0);
    expect(Math.abs(t.alt - altitudeByHand(101.287, -16.716, 40.71, -74.01, at))).toBeLessThan(0.8);
    expect(t.rises).toBeNull();
  });

  it('gives a rise time later that night for a star that is still down', () => {
    // From New York at 7 pm EST in January Arcturus is below the horizon; it rises after midnight, before dawn.
    const at = new Date('2027-01-16T00:00:00Z');
    const arcturus = starTonight(213.915, 19.182, 40.71, -74.01, at);
    expect(arcturus.alt).toBeLessThan(0);
    expect(arcturus.rises).not.toBeNull();
    expect(arcturus.rises!.getTime()).toBeGreaterThan(at.getTime());
    expect(Math.abs(altitudeByHand(213.915, 19.182, 40.71, -74.01, arcturus.rises!))).toBeLessThan(1.2);
  });
});
