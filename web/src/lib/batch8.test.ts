import { describe, expect, it } from 'vitest';
import { conjunctions, fullMoons, impact, milkyWayNights, moonDistanceKm, nextApsides, retrogrades, scope, sunFrom } from './batch8';

describe('conjunctions and retrogrades', () => {
  it('finds the Venus–Jupiter pairing of 1–2 March 2023', () => {
    const c = conjunctions(new Date('2023-02-15T00:00:00Z'), 30).find((x) => x.a === 'Venus' && x.b === 'Jupiter')!;
    expect(c.date.toISOString().slice(0, 10) >= '2023-03-01' && c.date.toISOString().slice(0, 10) <= '2023-03-02').toBe(true);
    expect(c.sepDeg).toBeLessThan(0.7);
  });
  it('finds Mars retrograde from early December 2024 to late February 2025', () => {
    const m = retrogrades(new Date('2024-11-01T00:00:00Z'), 150).find((r) => r.planet === 'Mars')!;
    expect(m.start.toISOString().slice(0, 7)).toBe('2024-12');
    expect(m.end.toISOString().slice(0, 7)).toBe('2025-02');
  });
});

describe('moon', () => {
  it('keeps the distance in range and finds apsides and full moons', () => {
    const d = moonDistanceKm(new Date('2026-12-24T00:00:00Z'));
    expect(d).toBeGreaterThan(356_000);
    expect(d).toBeLessThan(407_000);
    const a = nextApsides(new Date('2026-12-01T00:00:00Z'), 4);
    expect(a.map((x) => x.kind)).toEqual(a[0]!.kind === 'perigee' ? ['perigee', 'apogee', 'perigee', 'apogee'] : ['apogee', 'perigee', 'apogee', 'perigee']);
    const f = fullMoons(new Date('2026-01-01T00:00:00Z'), 13);
    expect(f).toHaveLength(13);
    expect(f.some((x) => x.supermoon)).toBe(true);
  });
  it('finds summer Milky Way nights in New York but none at midwinter dusk', () => {
    const jul = milkyWayNights(40.71, -74.01, new Date('2026-07-10T00:00:00Z'), 3);
    expect(jul.some((n) => n.minutes >= 60)).toBe(true);
    const dec = milkyWayNights(40.71, -74.01, new Date('2026-12-20T00:00:00Z'), 3);
    expect(dec.every((n) => n.minutes === 0)).toBe(true);
  });
});

describe('calculators', () => {
  it('works out telescope figures', () => {
    const s = scope(130, 650, 25, 52);
    expect(s.magnification).toBe(26);
    expect(s.trueFovDeg).toBeCloseTo(2, 5);
    expect(s.exitPupilMm).toBe(5);
    expect(s.maxUseful).toBe(260);
    expect(s.dawesArcsec).toBeCloseTo(0.89, 2);
  });
  it('sizes the Sun from Mars', () => {
    expect(sunFrom(1).deg).toBeCloseTo(0.533, 2);
    expect(sunFrom(1.524).brightness).toBeCloseTo(0.43, 2);
  });
  it('gives Meteor Crater about a kilometre across and Chelyabinsk an airburst', () => {
    const mc = impact(50, 12.8, 7800, 45);
    expect(mc.airburst).toBe(false);
    expect(mc.craterKm!).toBeGreaterThan(0.8);
    expect(mc.craterKm!).toBeLessThan(1.6);
    const ch = impact(19, 19, 3300, 18);
    expect(ch.airburst).toBe(true);
    expect(ch.energyMt).toBeGreaterThan(0.3);
    expect(ch.energyMt).toBeLessThan(0.8);
  });
});
