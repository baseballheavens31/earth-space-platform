/** The 2027 eclipse hub in every language. Build-time only. */
import { LOCALE_LIST } from '../i18n/locales';
import { ECLIPSE_2027_MESSAGES } from '../i18n/messages/eclipse2027';
import type { RouteMeta } from './routeMeta';

export const eclipse2027Routes = (): RouteMeta[] =>
  LOCALE_LIST.map((l) => {
    const m = ECLIPSE_2027_MESSAGES[l];
    return { path: m.path, title: m.metaTitle, description: m.description, ...(l === 'en' ? {} : { lang: l }) };
  });
