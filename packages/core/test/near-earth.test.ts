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
  it('agrees with Heavens-Above for London, 17 to 19 Dec 2026 (same elements): start within 1 minute, peak within 3 degrees', () => {
    // Heavens-Above PassSummary, ISS, London, times GMT: [visible start, max altitude].
    const reference: [string, number][] = [
      ['2026-12-17T04:53:24Z', 18],
      ['2026-12-17T06:26:21Z', 66],
      ['2026-12-18T05:40:19Z', 51],
      ['2026-12-18T07:13:58Z', 86],
      ['2026-12-19T04:54:09Z', 21],
      ['2026-12-19T06:27:04Z', 89],
    ];
    const ours = predictPasses(iss!, 51.5074, -0.1278, new Date('2026-12-16T15:00:00Z'), 72).filter((p) => p.visible);
    expect(ours).toHaveLength(reference.length);
    reference.forEach(([start, maxAlt], i) => {
      const p = ours[i]!;
      expect(Math.abs(p.visibleFrom!.time.getTime() - Date.parse(start)) / 60_000).toBeLessThan(1);
      expect(Math.abs(p.visiblePeak!.altitudeDeg - maxAlt)).toBeLessThan(3);
    });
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

describe('ISS ground position', () => {
  it('stays between 51.7° N and S at about 400 km, moving at about 7.66 km/s, and the track breaks at the date line', async () => {
    const { groundPoint, groundTrack } = await import('../src/astronomy/passes');
    const iss = { OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', EPOCH: '2026-12-18T05:21:43.628832', MEAN_MOTION: 15.4991342, ECCENTRICITY: 0.00069578, INCLINATION: 51.6314, RA_OF_ASC_NODE: 109.237, ARG_OF_PERICENTER: 140.9633, MEAN_ANOMALY: 219.1859, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 25544, ELEMENT_SET_NO: 999, REV_AT_EPOCH: 60028, BSTAR: 0.000072265182, MEAN_MOTION_DOT: 0.00003658, MEAN_MOTION_DDOT: 0 };
    for (let m = 0; m < 180; m += 7) {
      const g = groundPoint(iss, new Date(Date.parse('2026-12-18T06:00:00Z') + m * 60_000))!;
      expect(Math.abs(g.lat)).toBeLessThan(51.8);
      expect(g.altKm).toBeGreaterThan(380);
      expect(g.altKm).toBeLessThan(440);
      expect(g.speedKms).toBeGreaterThan(7.5);
      expect(g.speedKms).toBeLessThan(7.8);
    }
    const track = groundTrack(iss, new Date('2026-12-18T06:00:00Z'), 45, 90);
    for (const line of track) for (let i = 1; i < line.length; i += 1) expect(Math.abs(line[i]![0] - line[i - 1]![0])).toBeLessThan(30);
    expect(track.flat().length).toBeGreaterThan(200);
  });
});
