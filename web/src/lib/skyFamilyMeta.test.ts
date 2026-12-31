import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from './allRoutes';

// The sky template families: constellations, full moons, meteor showers, eclipses and month pages, in five languages.
const FAMILY =
  /^\/((es|pt|de|fr)\/)?(constellations|constelaciones|constelacoes|sternbilder|full-moons|luna|fases-da-lua|mondphasen|phases-de-la-lune|meteor-showers|lluvias-de-estrellas|chuvas-de-meteoros|sternschnuppen|etoiles-filantes|eclipses|finsternisse|month|mes|monat|mois)\/./;

describe('sky page families: search titles and descriptions', () => {
  const routes = STATIC_ROUTES.filter((r) => FAMILY.test(r.path));
  it('covers every family', () => {
    expect(routes.length).toBeGreaterThan(700);
  });
  it('keeps titles under 60 and descriptions between 70 and 165 characters', () => {
    const long = routes.filter((r) => r.title.length > 60).map((r) => `${r.path}: ${r.title}`);
    const bad = routes.filter((r) => !r.description || r.description.length < 70 || r.description.length > 165).map((r) => `${r.path}: ${r.description}`);
    expect(long).toEqual([]);
    expect(bad).toEqual([]);
  });
  it('gives each page its own title and description', () => {
    const dup = (key: 'title' | 'description') => {
      const seen = new Map<string, string>();
      return routes.filter((r) => r.canonical === undefined).flatMap((r) => {
        const k = `${r.lang ?? 'en'}|${r[key]}`;
        if (seen.has(k)) return [`${r.path} = ${seen.get(k)}`];
        seen.set(k, r.path);
        return [];
      });
    };
    expect(dup('title')).toEqual([]);
    expect(dup('description')).toEqual([]);
  });
  it('fixes German grammar after an article', () => {
    expect(routes.find((r) => r.path === '/de/sternschnuppen/southern-delta-aquariids')!.description).toMatch(/die Südlichen Delta-Aquariiden/);
  });
});
