/** One prerendered page per constellation (/constellations/orion, /es/constelaciones/orion …). Build-time only. */
import { constellations, type Constellation } from './constellations';
import type { RouteMeta } from './routeMeta';
import { LOCALES, type Locale } from '../i18n/locales';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { conMonth, conName, conPath, conTitle } from '../i18n/constellationLocale';

/** English search title, keyword first and at most 60 characters. */
const EN_TITLES: Record<string, string> = {
  'ursa-major': 'Big Dipper and Ursa Major: how to find them',
  'ursa-minor': 'Little Dipper and Ursa Minor: find the North Star',
  crux: 'Southern Cross (Crux): how to find it and its stars',
};

export function conTitleEn(c: Constellation): string {
  if (EN_TITLES[c.slug]) return EN_TITLES[c.slug]!;
  const options = [`${c.latin} constellation: how to find it and its brightest stars`, `${c.latin} constellation: how to find it and its stars`];
  return options.find((t) => t.length <= 60) ?? `${c.latin} constellation: how to find it`;
}

/** Meta description, at most 165 characters: drops the second name if the full one is too long. */
export function conDescription(c: Constellation, locale: Locale): string {
  const m = CONSTELLATION_MESSAGES[locale];
  const top = c.stars[0];
  const mag = top ? new Intl.NumberFormat(LOCALES[locale].intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.round(top.mag * 10) / 10 || 0) : null;
  const name = conName(c, locale);
  const full = m.description(name, c.latin, conMonth(c, locale), top?.name ?? null, mag);
  if (full.length <= 165) return full;
  return locale === 'en' ? m.description(c.latin, c.latin, conMonth(c, locale), top?.name ?? null, mag) : m.description(name, name, conMonth(c, locale), top?.name ?? null, mag);
}

export function constellationRoutes(locale: Locale = 'en'): RouteMeta[] {
  return constellations().map((c) => ({
    path: conPath(c.slug, locale),
    title: locale === 'en' ? conTitleEn(c) : conTitle(c, locale),
    description: conDescription(c, locale),
    ...(locale === 'en' ? {} : { lang: locale }),
  }));
}

export function constellationListRoute(locale: Exclude<Locale, 'en'>): RouteMeta {
  const m = CONSTELLATION_MESSAGES[locale];
  return { path: m.base, lang: locale, title: m.listTitle, description: m.listDescription };
}
