/**
 * One prerendered page per eclipse in the next five years (/eclipses/2027-08-02 and so on), in each language
 * that has the eclipse page translated. Kept apart from routeMeta so the eclipse calculator is only bundled into
 * the build-time renderer, not the site's main script.
 */
import { ECLIPSE_CITIES, eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { ECLIPSE_MESSAGES, type EclipseKind } from '../i18n/messages/eclipse';
import type { Locale } from '../i18n/locales';
import { eclipseBase } from '../i18n/twins';
import type { RouteMeta } from './routeMeta';

export function eclipseTitle(body: 'solar' | 'lunar', kind: EclipseKind, peak: Date, locale: Locale = 'en'): string {
  const m = ECLIPSE_MESSAGES[locale];
  return m.title(body, kind, m.titleDate(peak));
}

export function eclipseRoutes(from = new Date(), years = 5, locale: Locale = 'en'): RouteMeta[] {
  const m = ECLIPSE_MESSAGES[locale];
  const base = eclipseBase(locale);
  const n = ECLIPSE_CITIES.length;
  const day = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z');
  const until = day.getTime() + years * 365.25 * 86_400_000;
  const solar = upcomingSolarEclipses(day, 14).filter((e) => e.peak.getTime() < until);
  const lunar = upcomingLunarEclipses(day, 14).filter((e) => e.peak.getTime() < until);
  const lang = locale === 'en' ? {} : { lang: locale };
  return [
    ...solar.map((e) => ({
      peak: e.peak,
      path: `${base}/${eclipseSlug(e.peak)}`,
      title: `${eclipseTitle('solar', e.kind, e.peak, locale)}${m.titleSuffix}`,
      description: m.solarDescription(e.kind, m.titleDate(e.peak), n),
    })),
    ...lunar.map((e) => ({
      peak: e.peak,
      path: `${base}/${eclipseSlug(e.peak)}`,
      title: `${eclipseTitle('lunar', e.kind, e.peak, locale)}${m.titleSuffix}`,
      description: m.lunarDescription(e.kind, m.titleDate(e.peak), n),
    })),
  ]
    .sort((a, b) => a.peak.getTime() - b.peak.getTime())
    .map(({ path, title, description }) => ({ path, title, description, ...lang }));
}
