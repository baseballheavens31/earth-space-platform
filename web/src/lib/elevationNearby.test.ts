import { describe, expect, it } from 'vitest';
import { distanceKm } from './darkSkySearch';
import { nearbyGrid, surroundings } from './elevationNearby';

describe('nearby grid', () => {
  it('puts 49 points within 5 km, the place first', () => {
    const g = nearbyGrid(40.71, -74.01);
    expect(g).toHaveLength(49); // lattice points inside a circle of radius 4 steps
    expect(g[0]).toEqual({ lat: 40.71, lon: -74.01 });
    const far = Math.max(...g.map((p) => distanceKm(40.71, -74.01, p.lat, p.lon)));
    expect(far).toBeGreaterThan(4.9);
    expect(far).toBeLessThan(5.05);
  });
});

describe('surroundings', () => {
  it('finds the highest and lowest point with direction and distance', () => {
    const g = nearbyGrid(40, -105);
    // A slope rising to the west: height grows as longitude falls.
    const h = g.map((p) => Math.round(1600 + (-105 - p.lon) * 10_000));
    const s = surroundings(g, h)!;
    expect(s.highest.direction).toBe('west');
    expect(s.highest.km).toBeCloseTo(5, 0);
    expect(s.lowest.direction).toBe('east');
    expect(s.reliefM).toBeGreaterThan(1000);
    // The middle of a steady slope is higher than about half the points around it.
    expect(s.higherThan).toBeGreaterThan(0.4);
    expect(s.higherThan).toBeLessThan(0.6);
  });
  it('gives nothing when heights are missing or do not match the grid', () => {
    const g = nearbyGrid(51.5, -0.13);
    expect(surroundings(g, [35])).toBeNull();
    expect(surroundings(g, g.map(() => null))).toBeNull();
  });
  it('calls the place itself the highest when it is a summit', () => {
    const g = nearbyGrid(46, 7);
    const s = surroundings(g, g.map((p, i) => (i === 0 ? 3000 : 2000 - i)))!;
    expect(s.highest.direction).toBe('here');
    expect(s.higherThan).toBe(1);
  });
});
