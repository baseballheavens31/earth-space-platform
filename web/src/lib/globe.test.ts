import { describe, expect, it } from 'vitest';
import { antisolarPoint, clampTilt, quakeRadius, startRotation, wrap180 } from './globe';
import { subsolarPoint } from './subsolar';

describe('globe helpers', () => {
  it('antisolar point is opposite the Sun', () => {
    const t = new Date('2026-12-21T12:00:00Z');
    const s = subsolarPoint(t);
    const a = antisolarPoint(t);
    expect(a.lat).toBeCloseTo(-s.lat, 6);
    expect(Math.abs(wrap180(a.lon - s.lon))).toBeCloseTo(180, 6);
  });
  it('bigger earthquakes get bigger dots, within limits', () => {
    expect(quakeRadius(4.5)).toBe(3);
    expect(quakeRadius(7)).toBeGreaterThan(quakeRadius(6));
    expect(quakeRadius(12)).toBe(quakeRadius(9));
    expect(quakeRadius(null)).toBe(3);
  });
  it('rotation helpers', () => {
    expect(clampTilt(80)).toBe(60);
    expect(wrap180(190)).toBe(-170);
    expect(startRotation(-74, null)).toEqual([74, -20]);
    expect(startRotation(null, { lat: 10, lon: 120 })[0]).toBe(-120);
    expect(startRotation(null, null)).toEqual([30, -20]);
  });
});

describe('aurora zone and storms', () => {
  it('destination of 0 distance is the start point; 90° from the pole lands on the geomagnetic equator', async () => {
    const { destination } = await import('./globe');
    const [lon, lat] = destination({ lat: 10, lon: 20 }, 0, 45);
    expect(lat).toBeCloseTo(10, 6);
    expect(lon).toBeCloseTo(20, 6);
    expect(destination({ lat: 90, lon: 0 }, 30, 0)[1]).toBeCloseTo(60, 6);
  });
  it('the aurora ring moves towards the equator as Kp rises', async () => {
    const { auroraRings } = await import('./globe');
    const { geomagLat } = await import('./kIndex');
    const quiet = auroraRings(1);
    const storm = auroraRings(7);
    expect(storm.edge).toBeLessThan(quiet.edge);
    const ml = (r: [number, number][]) => geomagLat(r[0]![1], r[0]![0]);
    expect(ml(quiet.north)).toBeCloseTo(quiet.edge + 4, 0);
    expect(ml(storm.north)).toBeCloseTo(storm.edge + 4, 0);
    expect(ml(storm.south)).toBeCloseTo(-(storm.edge + 4), 0);
    expect(quiet.north).toHaveLength(73);
  });
  it('storm label in mph', async () => {
    const { stormLabel } = await import('./globe');
    expect(stormLabel({ id: 'a', name: 'Hurricane Test', lat: 0, lon: 0, windKt: 100 })).toBe('Hurricane Test, winds 115 mph');
    expect(stormLabel({ id: 'b', name: 'Cyclone X', lat: 0, lon: 0, windKt: null })).toBe('Cyclone X');
  });
});
