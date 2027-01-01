import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityRoutes, countryRoutes } from './cityRoutes';
import { LOCALE_LIST } from '../i18n/locales';
import { CITIES, citiesIn } from './cities';
import { CITY_MESSAGES } from '../i18n/messages/city';

describe('city and country search snippets', () => {
  for (const l of LOCALE_LIST) {
    it(`${l}: unique titles and descriptions of 70 to 165 characters`, () => {
      const all = [...cityRoutes(l), ...countryRoutes(l)];
      const bad = all.filter((r) => r.title.length > 65 || r.description.length < 70 || r.description.length > 165);
      expect(bad.map((r) => `${r.path}: ${r.title.length}/${r.description.length}`)).toEqual([]);
      expect(new Set(all.map((r) => r.title)).size).toBe(all.length);
      expect(new Set(all.map((r) => r.description)).size).toBe(all.length);
    });
  }
  it('cities that share a name carry their country in the title', () => {
    const t = (p: string, l: 'en' | 'fr' = 'en') => cityRoutes(l).find((r) => r.path === p)!.title;
    expect(t('/cities/canada/hamilton-ca')).toBe('Sunrise, sunset and moon phase in Hamilton, Canada');
    expect(t('/cities/new-zealand/hamilton-nz')).toBe('Sunrise, sunset and moon phase in Hamilton, New Zealand');
    expect(t('/cities/spain/barcelona')).toBe('Sunrise, sunset and moon phase in Barcelona, Spain');
    // In French St. Louis becomes Saint-Louis, like the city in Senegal.
    expect(t('/fr/villes/united-states/st-louis', 'fr')).toMatch(/^Saint-Louis, MO : /);
  });
  it('the city count written in the list titles is the real one', () => {
    for (const l of LOCALE_LIST) expect(CITY_MESSAGES[l].listTitle, l).toContain(String(CITIES.length));
    // The home pages and the English route title type the number too.
    for (const f of ['../i18n/messages/hub.ts', '../pages/es/EsHomePage.tsx', './routeMeta.ts']) {
      const counts = [...readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/(\d[\d,.]*) (?:cities|ciudades|cidades|Städte|Städten|villes)\b/g)].map((m) => m[1]);
      expect(counts.length, f).toBeGreaterThan(0);
      for (const n of counts) expect(n, f).toBe(String(CITIES.length));
    }
  });
  it('the UK, Canada, Germany, Russia and Mexico pages list at least 8 cities each', () => {
    for (const c of ['GB', 'CA', 'DE', 'RU', 'MX']) expect(citiesIn(c).length, c).toBeGreaterThanOrEqual(8);
    expect(citiesIn('GB').map((c) => c.name)).toEqual(expect.arrayContaining(['London', 'Manchester', 'Birmingham', 'Glasgow', 'Edinburgh', 'Cardiff', 'Belfast']));
  });
  it('city descriptions quote the city’s own daylight range', () => {
    const london = cityRoutes('en').find((r) => r.path === '/cities/united-kingdom/london')!;
    expect(london.description).toMatch(
      /^Sunrise and sunset in London, United Kingdom today, 7 h [45]\d min to 16 h 3\d min of daylight through the year/,
    );
    const share = cityRoutes('en').filter((r) => /h \d+ min to \d+ h \d+ min of daylight/.test(r.description)).length;
    expect(share).toBeGreaterThan(300);
  });
  it('country descriptions name the biggest cities', () => {
    const jp = countryRoutes('en').find((r) => r.path === '/cities/japan')!;
    expect(jp.description).toBe(
      'Japan: today’s sunrise, sunset and day length in all 17 cities we cover (Tokyo, Yokohama, Osaka…), with local time and a Sun, Moon and sky page for each.',
    );
    const de = countryRoutes('de').find((r) => r.path === '/de/staedte/germany')!;
    expect(de.description).toMatch(/^Deutschland: .* allen 1\d Städten \(Berlin, Hamburg…\)/);
    // A country name too long for the list of cities leaves the list out rather than run past 165 characters.
    expect(countryRoutes('de').find((r) => r.path === '/de/staedte/palestine')!.description).toBe(
      'Palästinensische Autonomiegebiete: Sonnenaufgang, -untergang und Tageslänge heute in allen 3 Städten, mit Ortszeit und eigener Seite zu Sonne, Mond und Himmel.',
    );
  });
});
