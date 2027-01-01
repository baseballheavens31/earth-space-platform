import { describe, expect, it } from 'vitest';
import { altitudeForEscape, bodyById, BODIES, blackHoleRadiusKm, escapeAt, escapeKms, formatPeriod, formatSmallKm, gmFromKg, EARTH_MASS_KG, kmsToMph } from './escapeVelocity';

const v = (id: string) => {
  const b = bodyById(id)!;
  return escapeKms(b.gm, b.radiusKm);
};

describe('escape velocity at the surface (NASA planetary fact sheets)', () => {
  it.each([
    ['sun', 617.7],
    ['mercury', 4.25],
    ['venus', 10.36],
    ['earth', 11.186],
    ['moon', 2.38],
    ['mars', 5.027],
    ['jupiter', 59.5],
    ['saturn', 35.5],
    ['uranus', 21.3],
    ['neptune', 23.5],
    ['pluto', 1.21],
  ])('%s: %d km/s', (id, kms) => expect(Math.abs(v(id) - kms) / kms).toBeLessThan(0.01));
  it('is about 11 m/s on Phobos and 0.5 km/s on Ceres', () => {
    expect(v('phobos') * 1000).toBeGreaterThan(10);
    expect(v('phobos') * 1000).toBeLessThan(12);
    expect(v('ceres')).toBeCloseTo(0.52, 1);
  });
  it('is about 25,000 mph at Earth', () => expect(kmsToMph(v('earth'))).toBeCloseTo(25_000, -3));
});

describe('orbits and the rest', () => {
  const earth = bodyById('earth')!;
  it('gives the space station at about 420 km: 7.66 km/s and about 93 minutes', () => {
    const r = escapeAt(earth.gm, 6371, 420);
    expect(r.orbit).toBeCloseTo(7.66, 1);
    expect(r.periodMin).toBeGreaterThan(92);
    expect(r.periodMin).toBeLessThan(94);
    expect(r.escape / r.orbit).toBeCloseTo(Math.SQRT2, 6);
  });
  it('gives 9.8 m/s² at the surface', () => expect(escapeAt(earth.gm, earth.radiusKm).gravity).toBeCloseTo(9.8, 1));
  it('gives a geostationary period of one sidereal day at 42,164 km from the centre', () =>
    expect(escapeAt(earth.gm, 42_164).periodMin).toBeCloseTo(1436.1, 0));
  it('squeezes Earth to about 8.9 mm and the Sun to about 2.95 km to make black holes', () => {
    expect(formatSmallKm(blackHoleRadiusKm(earth.gm))).toBe('8.9 mm');
    expect(blackHoleRadiusKm(bodyById('sun')!.gm)).toBeCloseTo(2.95, 2);
  });
  it('turns kilograms into GM', () => expect(gmFromKg(EARTH_MASS_KG)).toBeCloseTo(398_600, -2));
  it('finds where Earth escape velocity drops to 7.9 km/s (about one Earth radius up)', () => {
    const h = altitudeForEscape(earth.gm, earth.radiusKm, 7.9)!;
    expect(h).toBeGreaterThan(6300);
    expect(h).toBeLessThan(6500);
    expect(altitudeForEscape(earth.gm, earth.radiusKm, 20)).toBeNull();
  });
  it('formats periods', () => {
    expect(formatPeriod(27)).toBe('27 min');
    expect(formatPeriod(92.7)).toBe('1 h 33 min');
    expect(formatPeriod(1440 * 3.2)).toBe('3.2 days');
  });
  it('has unique ids', () => expect(new Set(BODIES.map((b) => b.id)).size).toBe(BODIES.length));
});
