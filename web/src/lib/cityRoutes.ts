/** One prerendered page per city (/cities/london, /es/ciudades/london …). Built only into the build-time renderer. */
import { CITIES, cityLabel, cityTitle } from './cities';
import type { RouteMeta } from './routeMeta';
import type { Locale } from '../i18n/locales';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { cityLabelIn, cityPath, cityTitleIn } from '../i18n/cityLocale';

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
