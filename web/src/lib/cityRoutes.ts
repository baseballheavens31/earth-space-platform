/** One prerendered page per city (/cities/london, /es/ciudades/london …). Built only into the build-time renderer. */
import { CITIES, citiesIn, cityLabel, cityTitle, COUNTRY_CODES } from './cities';
import { Y, type RouteMeta } from './routeMeta';
import { dayLengthRange } from './citySky';
import type { Locale } from '../i18n/locales';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { cityLabelIn, cityNameIn, cityPath, cityTitleIn, countryIn, countryPath } from '../i18n/cityLocale';
import { LOCALES } from '../i18n/locales';

/** The year's shortest and longest day for each city, worked out once and shared by every language. */
const RANGES = new Map<string, { short: number; long: number }>();
const rangeOf = (c: (typeof CITIES)[number]) => {
  let r = RANGES.get(c.slug);
  if (!r) RANGES.set(c.slug, (r = dayLengthRange(c.lat, c.lon, c.tz, Y)));
  return r;
};

/** The search description: with the city's own daylight range when it fits in a result (165 characters). */
function cityDescription(c: (typeof CITIES)[number], locale: Locale): string {
  const m = CITY_MESSAGES[locale];
  const label = locale === 'en' ? cityLabel(c) : cityLabelIn(c, locale);
  const aurora = Math.abs(c.lat) >= 45,
    south = c.lat < 0;
  const r = rangeOf(c);
  // Polar day or night has no clock length to quote; keep the general wording there. A long country name
  // ("República Democrática del Congo") is left out before the daylight range is.
  const labels = [label, cityNameIn(c, locale)];
  if (r.short > 0 && r.long < 1440)
    for (const l of labels) {
      const d = m.description(l, aurora, south, m.hm(r.short), m.hm(r.long));
      if (d.length <= 165) return d;
    }
  return labels.map((l) => m.description(l, aurora, south)).find((d) => d.length <= 165) ?? m.description(labels[1]!, aurora, south);
}

/** "Tokyo, Yokohama and Osaka" (three or fewer) or "Tokyo, Yokohama, Osaka…": the biggest cities first. */
function topNames(code: string, locale: Locale, max: number): string {
  const all = [...citiesIn(code)].sort((a, b) => b.pop - a.pop).map((c) => cityNameIn(c, locale));
  if (all.length <= max) return new Intl.ListFormat(locale === 'en' ? 'en-GB' : LOCALES[locale].intl, { type: 'conjunction' }).format(all);
  return `${all.slice(0, max).join(', ')}…`;
}

/** Boroughs and townships a few miles from a bigger city page, with the same clock and times within a minute or two: kept online, out of search. */
const NEAR_DUPLICATES = new Set(['queens', 'staten-island', 'soweto', 'quezon-city']);

export function cityRoutes(locale: Locale = 'en'): RouteMeta[] {
  const m = CITY_MESSAGES[locale];
  return CITIES.map((c) => ({
    path: cityPath(c.slug, locale),
    title: locale === 'en' ? cityTitle(c) : cityTitleIn(c, locale),
    place: { name: locale === 'en' ? cityLabel(c) : cityLabelIn(c, locale), lat: c.lat, lon: c.lon },
    description: cityDescription(c, locale),
    ...(locale === 'en' ? {} : { lang: locale }),
    ...(NEAR_DUPLICATES.has(c.slug) ? { noindex: true } : {}),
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
      // As many of the biggest cities as fit in a search result.
      description:
        [3, 2, 1].map((k) => m.countryDescription(name, n, topNames(code, locale, k))).find((d) => d.length <= 165) ??
        m.countryDescription(name, n, ''),
      ...(locale === 'en' ? {} : { lang: locale }),
      // A country with a single city page only repeats that city's sunrise and sunset: keep it out of search.
      ...(n <= 1 ? { noindex: true } : {}),
    };
  });
}
