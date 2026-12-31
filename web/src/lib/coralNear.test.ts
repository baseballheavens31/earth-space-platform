import { describe, expect, it } from 'vitest';
import type { ReefStation } from './batch2';
import { GLOBAL_EVENTS, nearestReefs, searchReefs } from './coralNear';

const reef = (name: string, lat: number, lon: number): ReefStation => ({ name, date: '2026-12-30', alert: 0, sst: 27, ssta: 0, hs: 0, dhw: 0, page: null, lat, lon });
const REEFS = [
  reef('Bermuda', 32.3, -64.8),
  reef('Florida Keys, Florida', 24.6, -81.5),
  reef('Maui, Hawaii', 20.9, -156.7),
  reef('Northern Great Barrier Reef', -16.9, 147.5),
  reef('Isla de Pascua (Rapa Nui)', -27.1, -109.4),
  reef('São Tomé', 0.3, 6.7),
];

describe('nearestReefs', () => {
  it('sorts by great-circle distance from the place', () => {
    const near = nearestReefs(REEFS, 40.71, -74.01, 2);
    expect(near.map((r) => r.name)).toEqual(['Bermuda', 'Florida Keys, Florida']);
    // Checked with an independent haversine (R = 6371 km): 1,244 km and 1,922 km.
    expect(near[0]!.km).toBeCloseTo(1244.3, 0);
    expect(near[1]!.km).toBeCloseTo(1921.8, 0);
  });
  it('finds the local reef from Honolulu', () => {
    const [r] = nearestReefs(REEFS, 21.3, -157.85, 1);
    expect(r!.name).toBe('Maui, Hawaii');
    expect(r!.km).toBeCloseTo(127.3, 0);
  });
});

describe('searchReefs', () => {
  it('matches every word, ignoring case, accents and punctuation', () => {
    expect(searchReefs(REEFS, 'great barrier').map((r) => r.name)).toEqual(['Northern Great Barrier Reef']);
    expect(searchReefs(REEFS, 'sao tome').map((r) => r.name)).toEqual(['São Tomé']);
    expect(searchReefs(REEFS, 'RAPA-NUI').map((r) => r.name)).toEqual(['Isla de Pascua (Rapa Nui)']);
    expect(searchReefs(REEFS, 'keys florida')).toHaveLength(1);
    expect(searchReefs(REEFS, 'florida maui')).toHaveLength(0);
  });
  it('returns everything for an empty query', () => {
    expect(searchReefs(REEFS, '  ')).toHaveLength(REEFS.length);
  });
});

describe('GLOBAL_EVENTS', () => {
  it('grows with each event', () => {
    const p = GLOBAL_EVENTS.map((e) => e.pct);
    expect(p).toEqual([...p].sort((a, b) => a - b));
    expect(p.at(-1)).toBe(84);
  });
});
