import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AU_KM, parseCad, parseCadDate, sizeFromH } from '../src/providers/jpl';
import { isSunlit, parseGp, predictPasses, satelliteAltitudeKm } from '../src/astronomy/passes';

const load = (f: string): unknown => JSON.parse(readFileSync(new URL(`./recorded/${f}`, import.meta.url), 'utf8'));

describe('JPL close approaches (recorded live response)', () => {
  it('parses rows, converts units and estimates size from brightness', () => {
    const { approaches, rejected } = parseCad(load('jpl-cad.json'));
    expect(rejected).toEqual([]);
    expect(approaches.map((a) => a.designation)).toEqual(['2026 XY', '2026 XO7']);
    const a = approaches[1]!;
    expect(a.time).toBe('2026-12-16T14:52:00.000Z');
    expect(a.distanceKm).toBeCloseTo(0.00342067982859769 * AU_KM, 0);
    expect(a.distanceLd).toBeGreaterThan(1.3);
    expect(a.distanceLd).toBeLessThan(1.4);
    expect(a.name).toBe('2026 XO7');
    expect(a.diameterKm).toBeNull();
    // H = 28.39: a few metres across.
    expect(a.estimatedSizeM![0]).toBeGreaterThan(3);
    expect(a.estimatedSizeM![1]).toBeLessThan(15);
  });
  it('reads JPL dates and the standard H to size relation', () => {
    expect(parseCadDate('2026-Dec-16 05:17')).toBe('2026-12-16T05:17:00.000Z');
    expect(parseCadDate('2026-Foo-16 05:17')).toBeNull();
    // H = 22 is the classic "about 140 m" threshold at albedo 0.14 (between our 0.25 and 0.05 bounds).
    const [lo, hi] = sizeFromH(22);
    expect(lo).toBeLessThan(140);
    expect(hi).toBeGreaterThan(140);
  });
  it('rejects a payload that is not a CAD response', () => {
    expect(() => parseCad({ hello: 1 })).toThrow();
  });
});

describe('satellite passes (recorded live CelesTrak elements)', () => {
  const [iss, css] = parseGp(load('celestrak-stations.json'));
  it('parses OMM records', () => {
    expect(iss!.OBJECT_NAME).toBe('ISS (ZARYA)');
    expect(css!.NORAD_CAT_ID).toBe(48274);
  });
  it('propagates the ISS to a realistic altitude (about 400 to 430 km)', () => {
    const alt = satelliteAltitudeKm(iss!, new Date('2026-12-16T15:00:00Z'))!;
    expect(alt).toBeGreaterThan(400);
    expect(alt).toBeLessThan(430);
  });
  it('finds passes about every 90 minutes of orbit and never more than one peak per pass', () => {
    const passes = predictPasses(iss!, 40.7128, -74.006, new Date('2026-12-16T12:00:00Z'), 72);
    expect(passes.length).toBeGreaterThan(5);
    expect(passes.length).toBeLessThan(25);
    for (const p of passes) {
      expect(p.peak.altitudeDeg).toBeGreaterThanOrEqual(10);
      expect(p.peak.altitudeDeg).toBeLessThanOrEqual(90);
      const minutes = (p.end.time.getTime() - p.start.time.getTime()) / 60_000;
      expect(minutes).toBeGreaterThanOrEqual(0);
      expect(minutes).toBeLessThan(10);
      if (p.visible) {
        // The visible stretch lies inside the pass and is in time order.
        expect(p.visibleFrom!.time.getTime()).toBeGreaterThanOrEqual(p.start.time.getTime());
        expect(p.visiblePeak!.time.getTime()).toBeGreaterThanOrEqual(p.visibleFrom!.time.getTime());
        expect(p.visibleUntil!.time.getTime()).toBeGreaterThanOrEqual(p.visiblePeak!.time.getTime());
        expect(p.visibleUntil!.time.getTime()).toBeLessThanOrEqual(p.end.time.getTime());
      }
    }
  });
  it('the Tiangong station (41.5 degree orbit) never passes over Tromsø at 69.6 degrees north', () => {
    expect(predictPasses(css!, 69.65, 18.96, new Date('2026-12-16T12:00:00Z'), 48)).toEqual([]);
  });
  it('shadow model: behind Earth is dark, beside or in front is lit', () => {
    const sun: [number, number, number] = [1, 0, 0];
    expect(isSunlit({ x: -6800, y: 0, z: 0 }, sun)).toBe(false);
    expect(isSunlit({ x: -6800, y: 6800, z: 0 }, sun)).toBe(true);
    expect(isSunlit({ x: 6800, y: 0, z: 0 }, sun)).toBe(true);
  });
});
