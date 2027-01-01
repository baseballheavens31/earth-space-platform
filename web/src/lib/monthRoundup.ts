/**
 * "The month on Earth and in the sky": one page per calendar month (UTC), /month/2027-01. The sky half is
 * computed (so it works for months ahead); the Earth half (strongest earthquakes, global temperature) is read
 * from USGS and NOAA once the month has data.
 */
import { preindustrialOffset, type TempMonth } from './batch13';
import type { RouteMeta } from './routeMeta';
import { LOCALES, type Locale } from '../i18n/locales';
import { MONTH_MESSAGES } from '../i18n/messages/month';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export interface MonthRef {
  year: number;
  /** 1 to 12 */
  month: number;
}

export function parseYm(ym: string): MonthRef | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(ym);
  if (!m) return null;
  const year = Number(m[1]);
  return year >= 1900 && year <= 2100 ? { year, month: Number(m[2]) } : null;
}

export const ymOf = (r: MonthRef) => `${r.year}-${String(r.month).padStart(2, '0')}`;
export const monthLabel = (r: MonthRef) => `${MONTH_NAMES[r.month - 1]} ${r.year}`;
export const shiftMonth = (r: MonthRef, by: number): MonthRef => {
  const i = r.year * 12 + (r.month - 1) + by;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
};
export const monthOfDate = (d: Date): MonthRef => ({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
/** Start (inclusive) and end (exclusive) of the month, UTC. */
export const monthBounds = (r: MonthRef): [Date, Date] => [
  new Date(Date.UTC(r.year, r.month - 1, 1)),
  new Date(Date.UTC(r.year, r.month, 1)),
];

export type MonthStatus = 'past' | 'current' | 'future';
export function monthStatus(r: MonthRef, now: Date): MonthStatus {
  const [start, end] = monthBounds(r);
  return now < start ? 'future' : now >= end ? 'past' : 'current';
}

/** "February 2027", "febrero de 2027", "Februar 2027": lower case where the language writes it so mid-sentence. */
export function monthLabelIn(r: MonthRef, locale: Locale): string {
  if (locale === 'en') return monthLabel(r);
  return new Intl.DateTimeFormat(LOCALES[locale].intl, { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(
    Date.UTC(r.year, r.month - 1, 15),
  );
}
/** The month's name alone, in the page's language. */
export function monthNameIn(month: number, locale: Locale): string {
  if (locale === 'en') return MONTH_NAMES[month - 1]!;
  return new Intl.DateTimeFormat(LOCALES[locale].intl, { timeZone: 'UTC', month: 'long' }).format(Date.UTC(2001, month - 1, 15));
}
export const monthPath = (r: MonthRef, locale: Locale = 'en') => `${MONTH_MESSAGES[locale].base}/${ymOf(r)}`;
export const monthTitle = (r: MonthRef, locale: Locale = 'en') => MONTH_MESSAGES[locale].title(monthLabelIn(r, locale));
export const monthDescription = (r: MonthRef, locale: Locale = 'en') => MONTH_MESSAGES[locale].description(monthLabelIn(r, locale));

/**
 * Prerendered months: the last 12, this one and the next, plus /month for the current one (English only; the
 * other languages link straight to the dated page).
 *
 * Past months stay online (the month-by-month links and the earthquake recap use them) but are noindex and out of
 * the sitemap: people search a month's sky before and during it ("night sky January 2027"), almost never after,
 * and a past month's full moon or eclipse is answered better by the full moon, past-eclipses and earthquake pages.
 * Worked out when the site is built (daily), so a month drops out of search the day after it ends.
 */
export function monthRoutes(now = new Date(), locale: Locale = 'en'): RouteMeta[] {
  const here = monthOfDate(now);
  const dated = Array.from({ length: 14 }, (_, i) => shiftMonth(here, i - 12)).map((r, i) => ({
    path: monthPath(r, locale),
    title: monthTitle(r, locale),
    description: monthDescription(r, locale),
    ...(locale === 'en' ? {} : { lang: locale }),
    ...(i < 12 ? { noindex: true } : {}),
  }));
  if (locale !== 'en') return dated;
  // The menu's "Month by month" link: the current month, pointing search engines at its dated page.
  return [...dated, { path: '/month', title: monthTitle(here), description: monthDescription(here), canonical: `/month/${ymOf(here)}` }];
}

export interface MonthTemp {
  /** Anomaly against 1850–1900 (°C). */
  vsPreindustrial: number;
  /** 1 = warmest of that calendar month on record. */
  rank: number;
  of: number;
}

/** The month's global temperature against pre-industrial, and its rank among the same month in every year. */
export function monthTemperature(months: TempMonth[], r: MonthRef): MonthTemp | null {
  const same = months.filter((m) => m.month === r.month);
  const it = same.find((m) => m.year === r.year);
  if (!it) return null;
  const off = preindustrialOffset(months);
  return { vsPreindustrial: it.anomaly - off, rank: same.filter((m) => m.anomaly > it.anomaly).length + 1, of: same.length };
}

export const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${n % 10 > 3 ? 'th' : s}`;
};
