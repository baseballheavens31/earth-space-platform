import { describe, expect, it } from 'vitest';
import { averagePerYear, fireballTable, fireballYears, nearestFireballs } from './fireballsNear';
import type { Fireball } from './serverCopies';

const fb = (date: string, impactKt: number, lat: number | null, lon: number | null, altKm: number | null = null, speedKms: number | null = null): Fireball => ({
  date, radiatedJ: 0, impactKt, lat, lon, altKm, speedKms,
});

const LIST: Fireball[] = [
  fb('2026-11-02T08:15:00Z', 0.35, 20.5, -150.2, 31, 18.2),
  fb('2026-06-10T22:01:00Z', 0.11, null, null),
  fb('2013-02-15T03:20:33Z', 440, 54.8, 61.1, 23.3, 18.6),
  fb('2009-10-08T02:57:00Z', 0.5, -4.2, 120.6, 19.1, 20.1),
];

describe('fireballs near a place', () => {
  it('sorts by great-circle distance from New York and gives the direction', () => {
    const near = nearestFireballs(LIST, 40.7128, -74.006);
    expect(near).toHaveLength(3); // the one without a location is left out
    // Independent haversine (R = 6371 km): Hawaii-area 7,400.7 km at 277.5°, Chelyabinsk 8,571.7 km at 24.7°, Indonesia 15,700.3 km at 336.3°.
    expect(near.map((f) => Math.round(f.km))).toEqual([7401, 8572, 15700]);
    expect(near.map((f) => f.dir)).toEqual(['west', 'northeast', 'northwest']);
  });

  it('lists years newest first and filters and sorts the table', () => {
    expect(fireballYears(LIST)).toEqual([2026, 2013, 2009]);
    expect(fireballTable(LIST, 2026, 'date').map((f) => f.date.slice(0, 10))).toEqual(['2026-11-02', '2026-06-10']);
    expect(fireballTable(LIST, null, 'energy')[0]!.impactKt).toBe(440);
    expect(fireballTable(LIST, null, 'speed')[0]!.speedKms).toBe(20.1);
    expect(fireballTable(LIST, null, 'altitude')[0]!.altKm).toBe(31);
  });

  it('averages over the last full years, counting empty years', () => {
    expect(averagePerYear(LIST, 2026, 10)).toBe(0); // 2016-2025: none in this sample
    expect(averagePerYear(LIST, 2014, 10)).toBeCloseTo(0.2, 9); // 2004-2013: 2009 and 2013
  });
});
