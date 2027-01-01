/** Shared helpers for translation batch t08 (planet, space weather and rain pages). */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LOCALES, type Locale } from '../locales';
import { cityName } from '../places';
import { twinFor } from '../twins';

/** " (en inglés)" after a link to a page that has no translation yet; empty in English. */
export const IN_ENGLISH: Record<Locale, string> = {
  en: '',
  es: ' (en inglés)',
  pt: ' (em inglês)',
  de: ' (auf Englisch)',
  fr: ' (en anglais)',
};

/** A link to a site page in the reader's language when it is translated, else to the English page marked "(in English)". */
export function SiteLink({ to, locale, children }: { to: string; locale: Locale; children: ReactNode }) {
  if (locale === 'en') return <Link to={to}>{children}</Link>;
  const [path, rest = ''] = to.split(/(?=[?#])/);
  const twin = twinFor(path!, locale);
  return (
    <>
      <Link to={`${twin ?? path}${rest}`}>{children}</Link>
      {twin ? '' : IN_ENGLISH[locale]}
    </>
  );
}

/** The home page of the reader's language. */
export const homePath = (locale: Locale) => (locale === 'en' ? '/' : `/${locale}`);

/** A place's name in the reader's language (the picker shows the same). */
export const placeLabel = (place: { id?: string; name: string }, locale: Locale) =>
  place.id === 'custom' ? place.name : cityName(place.name, locale);

/** Intl locale tag (English keeps US formats). */
export const intlOf = (locale: Locale) => LOCALES[locale].intl;

/** "March 3, 2027", "3 de marzo de 2027", "3. März 2027", "1er mars 2027". */
export function longDate(locale: Locale, d: Date, tz?: string | null): string {
  const s = new Intl.DateTimeFormat(intlOf(locale), {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    ...(tz ? { timeZone: tz } : {}),
  }).format(d);
  return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** "Mar 3", "3 mar", "3. März", "3 mars" (short month, no year). */
export function shortDate(locale: Locale, d: Date, tz?: string | null): string {
  const s = new Intl.DateTimeFormat(intlOf(locale), { month: 'short', day: 'numeric', ...(tz ? { timeZone: tz } : {}) }).format(d);
  return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** Clock time: "9:05 PM" in English, "21:05" elsewhere. */
export function clockTime(locale: Locale, d: Date, tz?: string | null): string {
  return new Intl.DateTimeFormat(intlOf(locale), {
    hour: 'numeric',
    minute: '2-digit',
    ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    ...(tz ? { timeZone: tz } : {}),
  }).format(d);
}

/** A number written with a decimal point ("3.1 m") in the reader's style ("3,1 m"). */
export const decimals = (locale: Locale, s: string) => (locale === 'en' ? s : s.replace(/(\d)\.(\d)/g, '$1,$2'));

/** Joins "a, b and c" in the reader's language. */
export function listOf(locale: Locale, items: string[]): string {
  return new Intl.ListFormat(intlOf(locale), { style: 'long', type: 'conjunction' }).format(items);
}
