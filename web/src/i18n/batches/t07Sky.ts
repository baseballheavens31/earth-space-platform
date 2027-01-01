/** Constellation names and addresses for the batch t07 sky pages, in each language. */
import { constellations, LATIN, type Constellation } from '../../lib/constellations';
import { conName, conPath } from '../constellationLocale';
import type { Locale } from '../locales';

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** The constellation with this IAU abbreviation ("Sgr"), or one named by astronomy-engine ("Sagittarius"). */
export function findConstellation(abbrOrName: string): Constellation | null {
  const all = constellations();
  return all.find((c) => c.abbr === abbrOrName) ?? all.find((c) => plain(c.latin) === plain(abbrOrName)) ?? null;
}

/** What the reader calls it: the Latin name in English (as the English pages do), the local name elsewhere. */
export function constellationLabel(abbrOrName: string, locale: Locale): string {
  const c = findConstellation(abbrOrName);
  if (!c) return LATIN[abbrOrName] ?? abbrOrName;
  return locale === 'en' ? c.latin : conName(c, locale);
}

/** The constellation's page in the page's language. */
export const constellationHref = (c: Constellation, locale: Locale) =>
  locale === 'en' ? `/constellations/${c.slug}` : conPath(c.slug, locale);
