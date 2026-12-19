import { describe, expect, it } from 'vitest';
import { cityRoutes } from './cityRoutes';
import { eclipseRoutes } from './eclipseRoutes';
import { STATIC_ROUTES, titleForRoute } from './routeMeta';

const all = [...STATIC_ROUTES, ...eclipseRoutes(new Date('2026-12-18T00:00Z')), ...cityRoutes()];

describe('search titles and descriptions', () => {
  it('fit in a search result: titles up to 65 characters, descriptions 70 to 165', () => {
    const long = all.filter((r) => titleForRoute(r).length > 80 || r.title.length > 65);
    expect(long.map((r) => r.path)).toEqual([]);
    const bad = all.filter((r) => r.description.length < 70 || r.description.length > 165);
    expect(bad.map((r) => `${r.path} (${r.description.length})`)).toEqual([]);
  });
  it('are unique', () => {
    expect(new Set(all.map((r) => r.title)).size).toBe(all.length);
    expect(new Set(all.map((r) => r.description)).size).toBe(all.length);
  });
  it('use lowercase, hyphenated paths', () => {
    expect(all.filter((r) => !/^\/[a-z0-9/-]*$/.test(r.path)).map((r) => r.path)).toEqual([]);
  });
  it('include one page per eclipse, starting with the 6 February 2027 annular eclipse', () => {
    const ecl = eclipseRoutes(new Date('2026-12-18T00:00Z'));
    expect(ecl[0]!.path).toBe('/eclipses/2027-02-06');
    expect(ecl.some((r) => r.path === '/eclipses/2027-08-02' && r.title === 'Total solar eclipse of 2 August 2027: when and where')).toBe(true);
  });
});
