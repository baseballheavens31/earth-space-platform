import { describe, expect, it } from 'vitest';
import { CLOUDS, LAYERS, LEAP_SECONDS, nightPath, solunar, subsolar, sunAltAt, VEI } from './batch9';

describe('day and night', () => {
  it('puts the Sun over the Tropic of Cancer at the June solstice, near Greenwich at noon UTC', () => {
    const s = subsolar(new Date('2026-06-21T12:00:00Z'));
    expect(s.lat).toBeCloseTo(23.44, 1);
    expect(Math.abs(s.lon)).toBeLessThan(2);
  });
  it('draws night over the southern pole in June and the northern pole in December', () => {
    expect(nightPath(new Date('2026-06-21T12:00:00Z')).startsWith('M0,180')).toBe(true);
    expect(nightPath(new Date('2026-12-21T12:00:00Z')).startsWith('M0,0')).toBe(true);
  });
  it('agrees with the Sun’s altitude: noon in London is day, midnight is night', () => {
    expect(sunAltAt(51.5, 0, new Date('2026-06-21T12:00:00Z'))).toBeGreaterThan(55);
    expect(sunAltAt(51.5, 0, new Date('2026-12-21T00:00:00Z'))).toBeLessThan(-50);
  });
});

describe('solunar', () => {
  it('gives majors of two hours and minors of one hour inside the day', () => {
    const start = new Date('2026-12-24T05:00:00Z');
    const p = solunar(40.71, -74.01, start);
    expect(p.length).toBeGreaterThanOrEqual(2);
    for (const x of p) {
      expect(x.end.getTime() - x.start.getTime()).toBe(x.kind === 'major' ? 7_200_000 : 3_600_000);
      expect(x.start.getTime() + (x.end.getTime() - x.start.getTime()) / 2).toBeGreaterThanOrEqual(start.getTime());
    }
  });
});

describe('reference data', () => {
  it('has 27 leap seconds, the last at the end of 2016', () => {
    expect(LEAP_SECONDS).toHaveLength(27);
    expect(LEAP_SECONDS.at(-1)).toBe('2016-12-31');
    expect(LEAP_SECONDS.filter((d) => d.startsWith('1972'))).toHaveLength(2);
  });
  it('has ten cloud genera, nine VEI levels and five layers reaching the centre', () => {
    expect(CLOUDS).toHaveLength(10);
    expect(VEI.map((v) => v.vei)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(LAYERS[0]!.r0).toBe(6371);
    expect(LAYERS.at(-1)!.r1).toBe(0);
  });
});
