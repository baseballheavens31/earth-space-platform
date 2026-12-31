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
