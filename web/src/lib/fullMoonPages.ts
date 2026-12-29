/**
 * One page per calendar month's full moon (/full-moons/january and translations), titled with the next one.
 * Months and names are worked out in UTC here; the page shows local times. No React, so build scripts can import it.
 */
import { fullMoonNames, fullMoons } from '@esi/core/calendar';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import type { Locale } from '../i18n/locales';
import { LOCALES } from '../i18n/locales';
import { TWINS } from '../i18n/twins';
import type { RouteMeta } from './routeMeta';

export const MONTH_SLUGS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const;
export const monthOfSlug = (slug: string) => (MONTH_SLUGS as readonly string[]).indexOf(slug);
export const fullMoonBase = (l: Locale) => TWINS.find((t) => t.en === '/full-moons')![l]!;

export interface NamedFullMoon {
  time: Date;
  distanceKm: number;
  size: 'supermoon' | 'micromoon' | null;
  /** English almanac name: "Wolf Moon", "Harvest Moon", "Blue Moon". */
  name: string;
}

/** Named full moons from `from` for about `count` lunations (UTC months). */
export function namedFullMoons(from: Date, count: number): NamedFullMoon[] {
  // Start a month early so a Blue Moon at the start of the list is still recognised as the second of its month.
  const moons = fullMoons(new Date(from.getTime() - 31 * 86_400_000), count + 1);
  const names = fullMoonNames(moons.map((m) => ({ time: m.time, month: m.time.getUTCMonth(), year: m.time.getUTCFullYear() })));
  return moons.map((m, i) => ({ ...m, name: names[i]! })).filter((m) => m.time >= from);
}

/** The full moons of the next occurrence of a calendar month (one, or two with a Blue Moon), on or after `from`. */
export function nextInMonth(month: number, from: Date): NamedFullMoon[] {
  const list = namedFullMoons(from, 15);
  const first = list.find((m) => m.time.getUTCMonth() === month);
  if (!first) return [];
  return list.filter((m) => m.time.getUTCMonth() === month && m.time.getUTCFullYear() === first.time.getUTCFullYear());
}

export function fullMoonMonthRoutes(from = new Date(), locale: Locale = 'en'): RouteMeta[] {
  const msg = FULL_MOON_MONTH_MESSAGES[locale];
  const day = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z');
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  return MONTH_SLUGS.map((slug, mo) => {
    const moons = nextInMonth(mo, day);
    const first = moons[0]!;
    const monthName = new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, mo, 15)));
    const name = msg.names[first.name] ?? first.name;
    return {
      path: `${fullMoonBase(locale)}/${slug}`,
      title: msg.metaTitle(monthName, first.time.getUTCFullYear(), name),
      description: msg.description(monthName, first.time.getUTCFullYear(), name),
      ...(locale === 'en' ? {} : { lang: locale }),
    } as RouteMeta;
  });
}
