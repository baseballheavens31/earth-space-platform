import { describe, expect, it } from 'vitest';
import { fullMoonMonthRoutes, nextInMonth } from './fullMoonPages';

describe('full moon month pages', () => {
  it('finds the Blue Moons of May 2026 and December 2028', () => {
    const may = nextInMonth(4, new Date('2026-01-01T00:00:00Z'));
    expect(may.map((m) => m.name)).toEqual(['Flower Moon', 'Blue Moon']);
    expect(may[1]!.time.toISOString().slice(0, 10)).toBe('2026-05-31');
    expect(nextInMonth(11, new Date('2028-01-01T00:00:00Z')).map((m) => m.name)).toEqual(['Cold Moon', 'Blue Moon']);
  });
  it('names the 2027 Harvest and Hunter’s Moons', () => {
    expect(nextInMonth(8, new Date('2027-01-01T00:00:00Z'))[0]!.name).toBe('Harvest Moon');
    expect(nextInMonth(9, new Date('2027-01-01T00:00:00Z'))[0]!.name).toBe("Hunter's Moon");
  });
  it('makes twelve pages per language with the next year', () => {
    const r = fullMoonMonthRoutes(new Date('2026-12-29T00:00:00Z'), 'de');
    expect(r).toHaveLength(12);
    expect(r[0]!.path).toBe('/de/mondphasen/january');
    expect(r[0]!.title).toBe('Vollmond Januar 2027: Wolfsmond, Datum und Uhrzeit');
    expect(r[11]!.title).toMatch(/^Vollmond Dezember 2027/);
  });
});
