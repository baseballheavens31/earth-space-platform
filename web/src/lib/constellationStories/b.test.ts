import { describe, expect, it } from 'vitest';
import { constellations } from '../constellations';
import { STORIES_B } from './b';

const words = (s: string) => s.trim().split(/\s+/).length;
const LANGS = ['en', 'es', 'pt', 'de', 'fr'] as const;

describe('constellation stories, second half', () => {
  const lastHalf = constellations().slice(44).map((c) => c.slug);

  it('covers exactly the last 44 constellations by Latin name', () => {
    expect(lastHalf).toHaveLength(44);
    expect(lastHalf[0]).toBe('lacerta');
    expect(lastHalf.at(-1)).toBe('vulpecula');
    expect(Object.keys(STORIES_B).sort()).toEqual([...lastHalf].sort());
  });

  it.each(lastHalf)('%s has all five languages, 60–120 English words', (slug) => {
    const s = STORIES_B[slug]!;
    for (const l of LANGS) {
      expect(s[l], `${slug}.${l}`).toBeTruthy();
      expect(words(s[l]), `${slug}.${l} length`).toBeGreaterThanOrEqual(45);
    }
    expect(words(s.en)).toBeGreaterThanOrEqual(60);
    expect(words(s.en)).toBeLessThanOrEqual(120);
    // Translations are written, not copied from English.
    for (const l of ['es', 'pt', 'de', 'fr'] as const) expect(s[l]).not.toBe(s.en);
  });

  it('keeps key facts right', () => {
    expect(STORIES_B['mensa']!.en).toMatch(/Table Mountain/);
    expect(STORIES_B['scutum']!.en).toMatch(/1683/);
    expect(STORIES_B['octans']!.en).toMatch(/south celestial pole/);
    expect(STORIES_B['vela']!.en).toMatch(/Argo/);
  });
});
