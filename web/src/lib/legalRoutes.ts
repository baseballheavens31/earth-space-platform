/** Privacy, terms and about in languages other than English (English is in routeMeta). Build-time only. */
import type { Locale } from '../i18n/locales';
import { LEGAL_MESSAGES } from '../i18n/messages/legal';
import type { RouteMeta } from './routeMeta';

export const legalRoutes = (locale: Exclude<Locale, 'en'>): RouteMeta[] =>
  (['privacy', 'terms', 'about'] as const).map((k) => {
    const p = LEGAL_MESSAGES[locale][k];
    return { path: p.path, lang: locale, title: p.metaTitle, description: p.description };
  });
