import { describe, expect, it } from 'vitest';
import { cumulativeKm, daysWords, riverLegs, travelDays } from './rainPath';

// The same straight test path as the mock server: 60 points heading south from Madison, Wisconsin.
const points = Array.from({ length: 60 }, (_, i) => [-89.4 + i * 0.006, 43.07 - i * 0.23] as [number, number]);
const site = (name: string, i: number) => ({ type: 'Feature', properties: { name }, geometry: { type: 'Point', coordinates: [-89.4 + i * 0.006, 43.07 - i * 0.23] } });
const sites = {
  features: [site('MISSISSIPPI RIVER AT MEMPHIS, TN', 40), site('YAHARA RIVER NEAR FULTON, WI', 2), site('ROCK RIVER AT DIXON, IL', 8), site('MISS. R. @ MI 96', 55), site('LAKE KEGONSA OUTLET', 1), site('ROCK RIVER NEAR JOSLIN, IL', 12)],
};

describe('riverLegs', () => {
  it('lists each river once, downstream order, with distance to its first gauge', () => {
    const legs = riverLegs(sites, points);
    expect(legs.map((l) => l.name)).toEqual(['Yahara River', 'Rock River', 'Mississippi River']);
    // Independent haversine sums (R = 6371 km): 51.2, 204.6 and 1,023.2 km.
    expect(legs[0]!.km).toBeCloseTo(51.16, 1);
    expect(legs[1]!.km).toBeCloseTo(204.64, 1);
    expect(legs[2]!.km).toBeCloseTo(1023.21, 1);
  });
  it('handles missing data', () => {
    expect(riverLegs(null, points)).toEqual([]);
    expect(riverLegs(sites, [])).toEqual([]);
  });
});

describe('cumulativeKm', () => {
  it('adds up the path', () => {
    const c = cumulativeKm(points);
    expect(c[0]).toBe(0);
    expect(c.at(-1)).toBeCloseTo(1509.25, 1);
  });
});

describe('travel time', () => {
  it('uses 2.5 miles an hour', () => {
    expect(travelDays(1000)).toBeCloseTo(10.356, 3);
    expect(daysWords(1000)).toBe('about 10 days');
    expect(daysWords(50)).toBe('under a day');
    expect(daysWords(90)).toBe('about 1 day');
  });
});
