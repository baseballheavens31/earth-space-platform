import { describe, expect, it } from 'vitest';
import { bestMonth, constellationBySlug, constellations, slugOf, visibleLatitudes } from './constellations';
import { STATIC_ROUTES } from './routeMeta';

describe('constellations', () => {
  const all = constellations();
  it('has 88 with unique slugs and Latin names', () => {
    expect(all).toHaveLength(88);
    expect(new Set(all.map((c) => c.slug)).size).toBe(88);
    expect(slugOf('Boötes')).toBe('bootes');
    expect(constellationBySlug('canes-venatici')?.abbr).toBe('CVn');
  });
  it('puts bright stars in the right constellation', () => {
    const ori = constellationBySlug('orion')!;
    expect(ori.stars.slice(0, 3).map((s) => s.name)).toEqual(expect.arrayContaining(['Rigel', 'Betelgeuse']));
    expect(constellationBySlug('canis-major')!.stars[0]!.name).toBe('Sirius');
    expect(constellationBySlug('lyra')!.stars[0]!.name).toBe('Vega');
    expect(ori.lines.length).toBeGreaterThan(0);
  });
  it('gives sensible seasons and latitudes', () => {
    expect(bestMonth(constellationBySlug('orion')!.ra)).toMatch(/January|February/);
    expect(bestMonth(constellationBySlug('scorpius')!.ra)).toMatch(/June|July/);
    expect(visibleLatitudes(constellationBySlug('crux')!).north).toBeLessThan(30);
    expect(visibleLatitudes(constellationBySlug('ursa-minor')!).south).toBeGreaterThan(-10);
  });
  it('does not clash with fixed routes', () => {
    const fixed = new Set(STATIC_ROUTES.map((r) => r.path));
    expect(all.some((c) => fixed.has(`/constellations/${c.slug}`))).toBe(false);
  });
});
