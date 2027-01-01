/** City names, labels, titles and addresses in each language. */
import { countryName as countryNameEn, CITIES, cityBySlug, cityLabel, countrySlug, nameRepeats, type City } from '../lib/cities';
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
const localCounts = new Map<Locale, Map<string, number>>();
/** Two or more cities with this name in this language (Saint-Louis, Senegal and Saint-Louis, MO in French). */
function nameRepeatsIn(c: City, locale: Locale): boolean {
  if (locale === 'en') return nameRepeats(c);
  let m = localCounts.get(locale);
  if (!m) {
    localCounts.set(locale, (m = new Map()));
    for (const o of CITIES) m.set(cityNameIn(o, locale), (m.get(cityNameIn(o, locale)) ?? 0) + 1);
  }
  return (m.get(cityNameIn(c, locale)) ?? 0) > 1;
}
export function cityTitleIn(c: City, locale: Locale): string {
  const m = CITY_MESSAGES[locale];
  const name = nameRepeatsIn(c, locale) ? cityLabelIn(c, locale) : cityNameIn(c, locale);
  const t = m.title(name, Math.abs(c.lat) >= 45);
  return t.length <= 65 ? t : m.titleShort(name);
}
/** Lower-case, accents removed: "Bogotá" and "bogota" match. */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
