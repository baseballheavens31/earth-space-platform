import { describe, expect, it } from 'vitest';
import { constellationBySlug } from './constellations';
import { FINDING, findingSteps } from './constellationFinding';

const LOCALES = ['en', 'es', 'pt', 'de', 'fr'] as const;
const words = (s: string) => s.trim().split(/\s+/).length;

describe('hand-written finding steps', () => {
  it('covers the twenty most searched constellations, each a real page', () => {
    const want = ['orion', 'ursa-major', 'ursa-minor', 'cassiopeia', 'cygnus', 'lyra', 'aquila', 'scorpius', 'sagittarius', 'leo', 'taurus', 'gemini', 'canis-major', 'crux', 'centaurus', 'pegasus', 'andromeda', 'perseus', 'bootes', 'virgo'];
    expect(Object.keys(FINDING).sort()).toEqual([...want].sort());
    for (const slug of want) expect(constellationBySlug(slug), slug).not.toBeNull();
  });

  it.each(Object.keys(FINDING))('%s has all five languages, written for each', (slug) => {
    const f = FINDING[slug]!;
    for (const l of LOCALES) {
      expect(words(f[l]), `${slug} ${l}`).toBeGreaterThanOrEqual(50);
      expect(words(f[l]), `${slug} ${l}`).toBeLessThanOrEqual(130);
      // Latin script only, curly quotes only.
      expect(f[l], `${slug} ${l}`).not.toMatch(/[\u0370-\u04ff"]/);
    }
    for (const l of LOCALES.slice(1)) expect(f[l]).not.toBe(f.en);
  });

  it('starts from the patterns people learn first', () => {
    expect(findingSteps('orion', 'en')).toMatch(/^Look for Orion’s Belt/);
    expect(findingSteps('ursa-minor', 'en')).toMatch(/Merak through Dubhe about five times/);
    expect(findingSteps('bootes', 'de')).toMatch(/Bogen zum Arktur/);
    expect(findingSteps('crux', 'pt')).toMatch(/Guardas/);
    expect(findingSteps('lynx', 'en')).toBeNull();
  });

  it('gives distances that match the star positions', () => {
    // Worked out from the catalogue: Belt (Alnilam) to Sirius 23.0°, to Aldebaran 23.1°; Acrux to the pole 26.9°,
    // 4.5 times the 6.0° from Gacrux; Castor to Pollux 4.5°.
    const D = Math.PI / 180;
    const sep = (a: [number, number], b: [number, number]) =>
      Math.acos(Math.sin(a[1] * D) * Math.sin(b[1] * D) + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.cos((a[0] - b[0]) * D)) / D;
    const star = (slug: string, name: string) => {
      const s = constellationBySlug(slug)!.stars.find((x) => x.name === name)!;
      return [s.ra, s.dec] as [number, number];
    };
    const sirius = star('canis-major', 'Sirius'), ald = star('taurus', 'Aldebaran');
    const belt = constellationBySlug('orion')!.stars.filter((s) => s.mag < 2.3 && s.dec < 0 && s.dec > -3);
    expect(belt.length).toBe(3);
    const alnilam = belt.sort((a, b) => a.ra - b.ra)[1]!;
    expect(sep([alnilam.ra, alnilam.dec], sirius)).toBeCloseTo(23, 0);
    expect(sep([alnilam.ra, alnilam.dec], ald)).toBeCloseTo(23, 0);
    expect(sep(star('gemini', 'Castor'), star('gemini', 'Pollux'))).toBeCloseTo(4.5, 0);
    const acrux = star('crux', 'Acrux'), gacrux = star('crux', 'Gacrux');
    expect(sep(acrux, [0, -90]) / sep(acrux, gacrux)).toBeCloseTo(4.5, 0);
    expect(findingSteps('crux', 'en')).toMatch(/four and a half times/);
  });
});
