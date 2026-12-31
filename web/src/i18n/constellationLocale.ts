/** Constellation names, months, titles and addresses in each language. */
import { bestMonth, bestMonthIndex, type Constellation } from '../lib/constellations';
import { constellationName } from './constellationNames';
import { LOCALES, type Locale } from './locales';
import { CONSTELLATION_MESSAGES } from './messages/constellation';

/** Local name ("Osa Mayor"); in English the English name ("Great Bear"). */
export const conName = (c: Constellation, locale: Locale) => constellationName(c.abbr, locale) ?? c.english;
/** "February", "febrero", "Februar", "février". */
export const conMonth = (c: Constellation, locale: Locale) =>
  locale === 'en'
    ? bestMonth(c.ra)
    : new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, bestMonthIndex(c.ra), 15));
export const conPath = (slug: string, locale: Locale) => `${CONSTELLATION_MESSAGES[locale].base}/${slug}`;
/** Search title, at most 60 characters. English uses the Latin name, the others their own. */
export function conTitle(c: Constellation, locale: Locale): string {
  const m = CONSTELLATION_MESSAGES[locale];
  const t = m.title(conName(c, locale), c.latin);
  return t.length <= 60 ? t : m.titleShort(locale === 'en' ? c.latin : conName(c, locale));
}
