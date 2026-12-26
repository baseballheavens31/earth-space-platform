/**
 * Dates, times and numbers in the page's language. English keeps the site's US formats; Spanish and Portuguese
 * use the 24-hour clock and their own month names and number punctuation.
 */
import { LOCALES, type Locale } from './locales';

const cache = new Map<string, Intl.DateTimeFormat>();
function dtf(locale: Locale, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(LOCALES[locale].intl, opts);
    cache.set(key, f);
  }
  return f;
}
const tzOpt = (tz: string | null | undefined) => (tz ? { timeZone: tz } : {});
const h24 = (locale: Locale) => (locale === 'en' ? {} : { hourCycle: 'h23' as const });

export interface Formats {
  /** "Saturday, 6 February 2027" style date, in UTC. */
  utcDate: (d: Date) => string;
  /** "15:59 UTC". */
  utcTime: (d: Date) => string;
  /** Local clock time: "3:59 PM" (en) or "15:59" (es, pt). */
  time: (d: Date, tz?: string | null) => string;
  /** Short local day: "Feb 6" / "6 feb" / "6 de fev.". */
  day: (d: Date, tz?: string | null) => string;
  /** Whole number with the language's grouping. */
  int: (n: number) => string;
  /** Number with a fixed count of decimals. */
  num: (n: number, digits: number) => string;
  /** Fraction as a percentage. */
  pct: (f: number) => string;
}

export function formats(locale: Locale): Formats {
  const intl = LOCALES[locale].intl;
  return {
    utcDate: (d) => {
      const s =
        locale === 'en'
          ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
          : dtf(locale, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
      const out = locale === 'fr' ? s.replace(/(^|\s)1 /, '$11er ') : s;
      return out.charAt(0).toUpperCase() + out.slice(1);
    },
    utcTime: (d) => dtf(locale, { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) + ' UTC',
    time: (d, tz) => dtf(locale, { ...tzOpt(tz), hour: 'numeric', minute: '2-digit', ...h24(locale) }).format(d),
    day: (d, tz) => dtf(locale, { ...tzOpt(tz), month: 'short', day: 'numeric' }).format(d),
    int: (n) => new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(n),
    num: (n, digits) => new Intl.NumberFormat(intl, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n),
    pct: (f) => new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: 0 }).format(f),
  };
}
