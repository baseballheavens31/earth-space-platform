/** Date and time phrases for batch t06's pages, with the right preposition for each language ("a las 15:04", "um 15:04"). */
import { LOCALES, type Locale } from '../locales';

const cache = new Map<string, Intl.DateTimeFormat>();
/** A cached date formatter in the language, 24-hour outside English. */
export function dtf(l: Locale, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const o = l === 'en' || !('hour' in opts) ? opts : { ...opts, hourCycle: 'h23' as const };
  const key = l + JSON.stringify(o);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(LOCALES[l].intl, o);
    cache.set(key, f);
  }
  return f;
}
const tzo = (tz?: string | null) => (tz ? { timeZone: tz } : {});

/** "15:04" (or "3:04 PM" in English). */
export const clock = (l: Locale, d: Date, tz?: string | null) => dtf(l, { hour: 'numeric', minute: '2-digit', ...tzo(tz) }).format(d);

/** The hour shown on the clock, for "a la 1" against "a las 2". */
const hourOf = (l: Locale, d: Date, tz?: string | null) =>
  Number(dtf(l, { hour: 'numeric', ...tzo(tz) }).formatToParts(d).find((p) => p.type === 'hour')?.value ?? '0');

/** "at 3:04 PM", "a las 15:04", "às 15:04", "um 15:04", "à 15:04". */
export function atClock(l: Locale, d: Date, tz?: string | null): string {
  const t = clock(l, d, tz);
  const h = hourOf(l, d, tz);
  switch (l) {
    case 'es':
      return `${h === 1 ? 'a la' : 'a las'} ${t}`;
    case 'pt':
      return `${h === 1 ? 'à' : 'às'} ${t}`;
    case 'de':
      return `um ${t}`;
    case 'fr':
      return `à ${t}`;
    default:
      return `at ${t}`;
  }
}

/** "5 de enero de 2027", "5. Januar 2027", "1er janvier 2027", "January 5, 2027". */
export function longDay(l: Locale, d: Date, tz?: string | null, withYear = true): string {
  const s = dtf(l, { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}), ...tzo(tz) }).format(d);
  return l === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** "on January 5, 2027", "el 5 de enero de 2027", "em 5 de janeiro de 2027", "am 5. Januar 2027", "le 5 janvier 2027". */
export function onDay(l: Locale, d: Date, tz?: string | null, withYear = true): string {
  const s = longDay(l, d, tz, withYear);
  return { en: `on ${s}`, es: `el ${s}`, pt: `em ${s}`, de: `am ${s}`, fr: `le ${s}` }[l];
}

/** "el 5 de enero de 2027 a las 15:04" and the like. */
export const onDayAt = (l: Locale, d: Date, tz?: string | null) => `${onDay(l, d, tz)} ${atClock(l, d, tz)}`;

/** Short day with weekday: "lunes, 5 ene", "Mo., 5. Jan.", "lun. 5 janv.". */
export const shortDay = (l: Locale, d: Date, tz?: string | null) =>
  // Spanish short weekdays ("mar" for martes, also "sea") are unclear, so Spanish spells the weekday out.
  dtf(l, { weekday: l === 'es' ? 'long' : 'short', day: 'numeric', month: 'short', ...tzo(tz) }).format(d);

/** "enero de 2027", "Januar 2027". */
export const monthYear = (l: Locale, d: Date, tz?: string | null) => {
  const s = dtf(l, { month: 'long', year: 'numeric', ...tzo(tz) }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
};
