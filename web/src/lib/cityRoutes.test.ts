import { describe, expect, it } from 'vitest';
import { cityRoutes, countryRoutes } from './cityRoutes';
import { LOCALE_LIST } from '../i18n/locales';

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
      'Japan: today’s sunrise, sunset and day length in all 6 cities we cover (Tokyo, Yokohama, Osaka…), with local time and a Sun, Moon and sky page for each.',
    );
    const de = countryRoutes('de').find((r) => r.path === '/de/staedte/germany')!;
    expect(de.description).toMatch(/^Deutschland: .*\(Berlin und Hamburg\)/);
  });
});
