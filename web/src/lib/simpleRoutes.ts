/** Pages whose search title and description live in their message file, one entry per language. Build-time only. */
import { LOCALE_LIST, type Locale } from '../i18n/locales';
import { ECLIPSE_2027_MESSAGES } from '../i18n/messages/eclipse2027';
import { FROST_MESSAGES } from '../i18n/messages/frost';
import type { RouteMeta } from './routeMeta';

type Meta = { path: string; metaTitle: string; description: string };
/** [messages, English page already listed in routeMeta?] */
const PAGES: [Record<Locale, Meta>, boolean][] = [
  [ECLIPSE_2027_MESSAGES, false],
  [FROST_MESSAGES, true],
];

export const simpleRoutes = (): RouteMeta[] =>
  PAGES.flatMap(([msgs, enListed]) =>
    LOCALE_LIST.filter((l) => !(enListed && l === 'en')).map((l) => ({
      path: msgs[l].path,
      title: msgs[l].metaTitle,
      description: msgs[l].description,
      ...(l === 'en' ? {} : { lang: l }),
    })),
  );
