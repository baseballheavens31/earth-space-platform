/** City names, labels, titles and addresses in each language. */
import { countryName as countryNameEn, cityBySlug, cityLabel, countrySlug, type City } from '../lib/cities';
import { LOCALES, type Locale } from './locales';
import { CITY_MESSAGES } from './messages/city';
import { cityName } from './places';

const regions = new Map<Locale, Intl.DisplayNames | null>();
/** Country name from its ISO code, in the page's language. */
export function countryIn(code: string, locale: Locale): string {
  if (locale === 'en') return countryNameEn(code);
  if (!regions.has(locale)) {
    try {
      regions.set(locale, new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' }));
    } catch {
      regions.set(locale, null);
    }
  }
  return regions.get(locale)?.of(code) ?? code;
}
export const cityNameIn = (c: City, locale: Locale) => (locale === 'en' ? c.name : cityName(c.name, locale));
/** "Portland, OR" in the US, "Londres, Reino Unido" elsewhere. */
export const cityLabelIn = (c: City, locale: Locale) =>
  locale === 'en'
    ? cityLabel(c)
    : c.country === 'US' && c.region
      ? `${cityNameIn(c, locale)}, ${c.region}`
      : `${cityNameIn(c, locale)}, ${countryIn(c.country, locale)}`;
/** /cities/united-states/new-york: each city sits under its country page. */
export const cityPath = (slug: string, locale: Locale) => {
  const c = cityBySlug(slug);
  return c ? `${CITY_MESSAGES[locale].base}/${countrySlug(c.country)}/${slug}` : `${CITY_MESSAGES[locale].base}/${slug}`;
};
export const countryPath = (code: string, locale: Locale) => `${CITY_MESSAGES[locale].base}/${countrySlug(code)}`;
export function cityTitleIn(c: City, locale: Locale): string {
  const m = CITY_MESSAGES[locale];
  const t = m.title(cityNameIn(c, locale), Math.abs(c.lat) >= 45);
  return t.length <= 65 ? t : m.titleShort(cityNameIn(c, locale));
}
/** Lower-case, accents removed: "Bogotá" and "bogota" match. */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
