import { describe, expect, it } from 'vitest';
import { distanceKm } from './geo';
import { distanceToZone, nearestZones } from './zoneDistance';

// A one-degree square from 44° to 45° N and 72° to 71° W (about the size of a New Hampshire forecast area).
const square = { type: 'Polygon', coordinates: [[[-72, 44], [-71, 44], [-71, 45], [-72, 45], [-72, 44]]] };

describe('distance to a forecast zone', () => {
  it('straight south of the square: distance to its southern edge', () => {
    const d = distanceToZone(43, -71.5, square)!;
    // Independent check: great-circle distance from 43° N to 44° N on the same meridian.
    expect(d.km).toBeCloseTo(distanceKm(43, -71.5, 44, -71.5), -1);
    expect(d.direction).toBe('north');
  });
  it('off a corner: distance to the corner', () => {
    const d = distanceToZone(43, -73, square)!;
    expect(d.km).toBeGreaterThan(distanceKm(43, -73, 44, -72) * 0.99);
    expect(d.km).toBeLessThan(distanceKm(43, -73, 44, -72) * 1.01);
    expect(d.direction).toBe('northeast');
  });
  it('MultiPolygon and the date line', () => {
    const across = { type: 'MultiPolygon', coordinates: [[[[179, 50], [181, 50], [181, 51], [179, 51], [179, 50]]]] };
    // 178.5° W is 181.5° on the ring's continuous scale, so the ring's east edge (drawn at 181°) is 0.5° of longitude to the west.
    const d = distanceToZone(50.5, -178.5, across)!;
    expect(d.km).toBeCloseTo(0.5 * 111.32 * Math.cos((50.5 * Math.PI) / 180), 0);
    expect(d.direction).toBe('west');
  });
  it('nearest first', () => {
    const far = { id: 'far', geometry: { type: 'Polygon', coordinates: [[[-80, 50], [-79, 50], [-79, 51], [-80, 50]]] } };
    const near = { id: 'near', geometry: square };
    expect(nearestZones([far, near], 43, -71.5, 1).map((z) => z.id)).toEqual(['near']);
    expect(nearestZones([far, near], 43, -71.5).map((z) => z.id)).toEqual(['near', 'far']);
  });
});
