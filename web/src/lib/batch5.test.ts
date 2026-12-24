import { describe, expect, it } from 'vitest';
import catalog from '../data/messier.json';
import { compass8, darkWindow, declText, gear, magneticAt, noonAltitude, npf, panelTilt, pixelPitch, placeObjects, rule500, shadowLength, type DeepSky } from './batch5';

describe('deep sky', () => {
  const objs = (catalog as { objects: DeepSky[] }).objects;
  it('has all 110 Messier objects with coordinates', () => {
    expect(objs).toHaveLength(110);
    expect(objs.find((o) => o.m === 31)).toMatchObject({ name: 'Andromeda Galaxy', type: 'Galaxy' });
    expect(objs.every((o) => o.ra >= 0 && o.ra < 360 && o.dec >= -90 && o.dec <= 90)).toBe(true);
  });
  it('finds a dark window and puts Andromeda high on an autumn evening in New York', () => {
    const w = darkWindow(40.71, -74.01, new Date('2026-10-15T16:00:00Z'))!;
    expect(w.start.getUTCHours()).toBeGreaterThanOrEqual(23);
    const m31 = placeObjects(objs.filter((o) => o.m === 31), 40.71, -74.01, w)[0]!;
    expect(m31.bestAlt).toBeGreaterThan(75);
  });
  it('has no dark window at midsummer in Tromsø', () => {
    expect(darkWindow(69.65, 18.96, new Date('2026-06-21T10:00:00Z'))).toBeNull();
  });
  it('suggests gear by brightness', () => {
    expect(gear(3.4)).toBe('Eyes in a dark sky');
    expect(gear(9)).toBe('Small telescope');
    expect(compass8(359)).toBe('N');
    expect(compass8(135)).toBe('SE');
  });
});

describe('magnetic and sun', () => {
  it('gives about 12.5° W in New York (WMM-2025)', () => {
    const m = magneticAt(40.71, -74.01, new Date('2026-12-24T00:00:00Z'));
    expect(m.declination).toBeGreaterThan(-13.5);
    expect(m.declination).toBeLessThan(-11.5);
    expect(declText(m.declination)).toMatch(/° W$/);
  });
  it('works out shadows, noon heights and panel tilt', () => {
    expect(shadowLength(6, 45)).toBeCloseTo(6, 5);
    expect(shadowLength(6, 0)).toBeNull();
    expect(noonAltitude(40.71, new Date('2026-06-21T16:00:00Z'))).toBeCloseTo(72.7, 0);
    expect(panelTilt(40.7)).toEqual({ yearRound: 41, winter: 56, summer: 26 });
  });
});

describe('astrophotography', () => {
  it('applies the 500 and NPF rules', () => {
    expect(rule500(24, 1)).toBeCloseTo(20.8, 1);
    expect(rule500(24, 1.5)).toBeCloseTo(13.9, 1);
    const p = pixelPitch(36, 24);
    expect(p).toBeCloseTo(6.0, 1);
    expect(npf(24, 2.8, p)).toBeCloseTo((35 * 2.8 + 30 * p) / 24, 5);
    expect(npf(24, 2.8, p, 60)).toBeCloseTo(npf(24, 2.8, p) * 2, 5);
  });
});
