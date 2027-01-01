/** Small language helpers shared by the batch t09 pages (dates, lists, planet and compass words). */
import { LOCALES, type Locale } from '../locales';

/** A date formatter in the page's language: 24-hour clock outside English, "1er" for the first of the month in French. */
export function dateFormat(locale: Locale, opts: Intl.DateTimeFormatOptions): (d: Date) => string {
  const withHour = opts.hour !== undefined;
  const f = new Intl.DateTimeFormat(LOCALES[locale].intl, { ...opts, ...(withHour && locale !== 'en' ? { hourCycle: 'h23' as const } : {}) });
  return (d) => {
    const s = f.format(d);
    return locale === 'fr' && opts.day ? s.replace(/(^|\s)1 (?=\p{L})/u, '$11er ') : s;
  };
}

/** "A, B and C" in the page's language; English keeps the site's comma list. */
export function listWords(locale: Locale, items: string[], englishJoin = ', '): string {
  if (locale === 'en') return items.join(englishJoin);
  return new Intl.ListFormat(LOCALES[locale].intl, { type: 'conjunction' }).format(items);
}

/** Planet names, keyed by the English name. */
export const PLANET_NAMES: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: { Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno' },
  pt: { Mercury: 'Mercúrio', Venus: 'Vênus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Netuno' },
  de: { Mercury: 'Merkur', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptun' },
  fr: { Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune' },
};
export const planetName = (name: string, locale: Locale): string => (locale === 'en' ? name : (PLANET_NAMES[locale][name] ?? name));

/** Eight-point compass abbreviations, keyed by the English ones. */
const COMPASS_SHORT: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  pt: { N: 'N', NE: 'NE', E: 'L', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  de: { N: 'N', NE: 'NO', E: 'O', SE: 'SO', S: 'S', SW: 'SW', W: 'W', NW: 'NW' },
  fr: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
};
export const compassShort = (point: string, locale: Locale): string => (locale === 'en' ? point : (COMPASS_SHORT[locale][point] ?? point));
