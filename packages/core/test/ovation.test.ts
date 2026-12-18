import { describe, expect, it } from 'vitest';
import { ovationAt, ovationNear, parseOvation } from '../src/providers/swpc';

function sample() {
  const coordinates: number[][] = [];
  for (let lon = 0; lon < 360; lon += 1)
    for (let lat = -90; lat <= 90; lat += 1) {
      // A band around 67 N and 67 S, strongest at lon 250 (over Canada).
      const band = Math.max(0, 30 - Math.abs(Math.abs(lat) - 67) * 6);
      coordinates.push([lon, lat, lon === 250 && lat === 67 ? 88 : band]);
    }
  coordinates.push([0, 90, 99]);
  return { 'Observation Time': '2026-12-18T20:02:00Z', 'Forecast Time': '2026-12-18T21:26:00Z', 'Data Format': '[Longitude, Latitude, Aurora]', coordinates };
}

describe('OVATION aurora grid', () => {
  const g = parseOvation(sample());
  it('reads times and the strongest cell, ignoring the pole', () => {
    expect(g.forecast).toBe('2026-12-18T21:26:00Z');
    expect(g.maxNorth).toBe(88);
    expect(g.maxSouth).toBe(30);
  });
  it('looks up a place with negative longitude', () => {
    expect(ovationAt(g, 67, -110)).toBe(88); // -110 E = 250
    expect(ovationAt(g, 40, -74)).toBe(0);
  });
  it('finds the best chance within reach of a place', () => {
    expect(ovationNear(g, 60, -110, 800)).toBe(88);
    expect(ovationNear(g, 45, -74, 300)).toBe(0);
  });
  it('rejects a broken file', () => {
    expect(() => parseOvation({ coordinates: [] })).toThrow();
  });
});
