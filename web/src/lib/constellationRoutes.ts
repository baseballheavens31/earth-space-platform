/** One prerendered page per constellation (/constellations/orion, /es/constelaciones/orion …). Build-time only. */
import { constellations } from './constellations';
import type { RouteMeta } from './routeMeta';
import type { Locale } from '../i18n/locales';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { conMonth, conName, conPath, conTitle } from '../i18n/constellationLocale';

export function constellationRoutes(locale: Locale = 'en'): RouteMeta[] {
  const m = CONSTELLATION_MESSAGES[locale];
  return constellations().map((c) => ({
    path: conPath(c.slug, locale),
    title: locale === 'en' ? (`${c.latin} constellation: how to find it and its brightest stars`.length <= 65 ? `${c.latin} constellation: how to find it and its brightest stars` : `${c.latin} constellation: how to find it and its stars`) : conTitle(c, locale),
    description: m.description(conName(c, locale), c.latin, conMonth(c, locale)),
    ...(locale === 'en' ? {} : { lang: locale }),
  }));
}

export function constellationListRoute(locale: Exclude<Locale, 'en'>): RouteMeta {
  const m = CONSTELLATION_MESSAGES[locale];
  return { path: m.base, lang: locale, title: m.listTitle, description: m.listDescription };
}
