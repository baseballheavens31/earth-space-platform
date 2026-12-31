import { describe, expect, it } from 'vitest';
import { earthDistanceRange, parseDay, sunToBodyKm } from './lightTime';

const AU = 149_597_870.7;
const C = 299_792.458;

describe('sunlight to each planet', () => {
  it('matches the planets’ distances from the Sun', () => {
    const t = new Date('2026-12-31T12:00:00Z');
    // Sunlight takes about 8.3 minutes to Earth's distance, about 3.2 minutes to Mercury (0.31–0.47 AU)
    const merc = sunToBodyKm('mercury', t)! / AU;
    expect(merc).toBeGreaterThan(0.3);
    expect(merc).toBeLessThan(0.47);
    // Neptune's orbit is nearly circular at about 29.8–30.3 AU: about 4.1 hours of light
    const nep = sunToBodyKm('neptune', t)! / C / 3600;
    expect(nep).toBeGreaterThan(4.1);
    expect(nep).toBeLessThan(4.2);
    expect(sunToBodyKm('sun', t)).toBeNull();
  });
});

describe('closest and farthest from Earth', () => {
  const from = new Date('2026-01-01T00:00:00Z');
  it('finds the 2035 close approach of Mars (0.3804 AU on September 11, NASA/JPL)', () => {
    const r = earthDistanceRange('mars', from, 20)!;
    expect(r.minKm / AU).toBeCloseTo(0.3804, 3);
    expect(r.minAt.toISOString().slice(0, 10)).toBe('2035-09-11');
    // Mars at conjunction behind the Sun is about 2.67 AU away: about 22 minutes of light
    expect(r.maxKm / C / 60).toBeGreaterThan(21.8);
    expect(r.maxKm / C / 60).toBeLessThan(22.5);
  });
  it('gives Earth’s perihelion and aphelion for the Sun (0.983 and 1.017 AU)', () => {
    const r = earthDistanceRange('sun', from, 1)!;
    expect(r.minKm / AU).toBeCloseTo(0.9833, 3);
    expect(r.maxKm / AU).toBeCloseTo(1.0167, 3);
    expect(r.minAt.getUTCMonth()).toBe(0); // early January
    expect(r.maxAt.getUTCMonth()).toBe(6); // early July
  });
  it('keeps the Moon between about 356,000 and 407,000 km', () => {
    const r = earthDistanceRange('moon', from, 20)!;
    expect(r.minKm).toBeGreaterThan(356_000);
    expect(r.minKm).toBeLessThan(358_000);
    expect(r.maxKm).toBeGreaterThan(406_000);
    expect(r.maxKm).toBeLessThan(407_000);
  });
  it('gives Jupiter about 33 to 54 minutes of light', () => {
    const r = earthDistanceRange('jupiter', from, 20)!;
    expect(r.minKm / C / 60).toBeGreaterThan(32);
    expect(r.minKm / C / 60).toBeLessThan(35);
    expect(r.maxKm / C / 60).toBeGreaterThan(52);
    expect(r.maxKm / C / 60).toBeLessThan(55);
  });
  it('returns null for Earth itself', () => {
    expect(earthDistanceRange('earth', from, 1)).toBeNull();
  });
});

describe('parseDay', () => {
  it('accepts real dates only', () => {
    expect(parseDay('2027-02-20')!.toISOString()).toBe('2027-02-20T12:00:00.000Z');
    expect(parseDay('2027-02-30')).toBeNull();
    expect(parseDay('1800-01-01')).toBeNull();
    expect(parseDay('tomorrow')).toBeNull();
    expect(parseDay(null)).toBeNull();
  });
});
