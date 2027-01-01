/** Search titles and descriptions of translation batch t14, one entry per language (build time only). */
import type { Locale } from '../locales';
import { PEOPLE_IN_SPACE_MESSAGES } from '../messages/peopleInSpace';

type Meta = { path: string; metaTitle: string; description: string };

/** Message files of the batch, by name (the tests walk them for English left untranslated). */
export const T14_MESSAGES = {
  peopleInSpace: PEOPLE_IN_SPACE_MESSAGES,
};

/** [messages, English page already listed in routeMeta?] */
export const T14_PAGES: [Record<Locale, Meta>, boolean][] = Object.values(T14_MESSAGES).map((m) => [m, true]);
