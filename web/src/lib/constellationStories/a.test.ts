import { describe, expect, it } from 'vitest';
import { constellations } from '../constellations';
import { STORIES_A } from './a';
import { CONSTELLATION_STORIES, constellationStory } from './index';

const LOCALES = ['en', 'es', 'pt', 'de', 'fr'] as const;
const words = (s: string) => s.trim().split(/\s+/).length;
// The first 44 of the 88 in alphabetical order of the Latin name, as the list page sorts them.
const first44 = constellations().slice(0, 44);

describe('constellation stories, Andromeda to Indus', () => {
  it('covers exactly the first 44 constellations', () => {
    expect(first44[0]!.slug).toBe('andromeda');
    expect(first44[43]!.slug).toBe('indus');
    expect(Object.keys(STORIES_A).sort()).toEqual(first44.map((c) => c.slug).sort());
  });

  it.each(first44.map((c) => c.slug))('%s has all five languages, 60–120 words each', (slug) => {
    const s = STORIES_A[slug]!;
    for (const l of LOCALES) {
      const n = words(s[l]);
      expect(n, `${slug} ${l}: ${n} words`).toBeGreaterThanOrEqual(60);
      expect(n, `${slug} ${l}: ${n} words`).toBeLessThanOrEqual(120);
      // Only Latin script (no look-alike Cyrillic or Greek letters slipped in), no straight quotes.
      expect(s[l], `${slug} ${l}`).not.toMatch(/[\u0370-\u04ff"]/);
    }
    // Written per language, not left in English.
    for (const l of LOCALES.slice(1)) expect(s[l]).not.toBe(s.en);
  });

  it('says plainly when a constellation has no myth', () => {
    for (const slug of ['antlia', 'caelum', 'circinus', 'fornax', 'horologium', 'dorado', 'indus']) expect(STORIES_A[slug]!.en).toMatch(/has no myth/);
  });

  it('is served through the shared loader', () => {
    expect(constellationStory('andromeda', 'en')).toMatch(/chained to a rock/);
    expect(constellationStory('andromeda', 'de')).toMatch(/Felsen/);
    expect(constellationStory('no-such-constellation', 'en')).toBeNull();
    expect(Object.keys(CONSTELLATION_STORIES).length).toBeGreaterThanOrEqual(44);
  });
});
