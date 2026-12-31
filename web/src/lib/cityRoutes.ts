/** One prerendered page per city (/cities/london, /es/ciudades/london …). Built only into the build-time renderer. */
import { CITIES, citiesIn, cityLabel, cityTitle, COUNTRY_CODES } from './cities';
import type { RouteMeta } from './routeMeta';
import type { Locale } from '../i18n/locales';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { cityLabelIn, cityPath, cityTitleIn, countryIn, countryPath } from '../i18n/cityLocale';

export function cityRoutes(locale: Locale = 'en'): RouteMeta[] {
  const m = CITY_MESSAGES[locale];
  return CITIES.map((c) => ({
    path: cityPath(c.slug, locale),
    title: locale === 'en' ? cityTitle(c) : cityTitleIn(c, locale),
    place: { name: locale === 'en' ? cityLabel(c) : cityLabelIn(c, locale), lat: c.lat, lon: c.lon },
    description: m.description(locale === 'en' ? cityLabel(c) : cityLabelIn(c, locale), Math.abs(c.lat) >= 45, c.lat < 0),
    ...(locale === 'en' ? {} : { lang: locale }),
  }));
}

/** The city list in each language other than English (English is in routeMeta). */
export function cityListRoute(locale: Exclude<Locale, 'en'>): RouteMeta {
  const m = CITY_MESSAGES[locale];
  return { path: m.base, lang: locale, title: m.listTitle, description: m.listDescription(CITIES.length) };
}

/** One page per country listing its cities (/cities/france, /es/ciudades/france …). */
export function countryRoutes(locale: Locale = 'en'): RouteMeta[] {
  const m = CITY_MESSAGES[locale];
  return COUNTRY_CODES.map((code) => {
    const n = citiesIn(code).length,
      name = countryIn(code, locale);
    return {
      path: countryPath(code, locale),
      title: m.countryTitle(name, n).length <= 65 ? m.countryTitle(name, n) : m.countryTitleShort(name),
      description: m.countryDescription(name, n),
      ...(locale === 'en' ? {} : { lang: locale }),
      // A country with a single city page only repeats that city's sunrise and sunset: keep it out of search.
      ...(n <= 1 ? { noindex: true } : {}),
    };
  });
}
