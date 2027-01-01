/** Search titles and descriptions of translation batch t13, one entry per language (build time only). */
import type { Locale } from '../locales';
import { ASTRO_CALENDAR_MESSAGES } from '../messages/astroCalendar';
import { MY_PLACES_MESSAGES } from '../messages/myPlaces';

type Meta = { path: string; metaTitle: string; description: string; noindex?: boolean };

/** Message files of the batch, by name (the tests walk them for English left untranslated). */
export const T13_MESSAGES = {
  astroCalendar: ASTRO_CALENDAR_MESSAGES,
  myPlaces: MY_PLACES_MESSAGES,
};

/** [messages, English page already listed in routeMeta?]: both English pages are. My places carries noindex. */
export const T13_PAGES: [Record<Locale, Meta>, boolean][] = [
  [ASTRO_CALENDAR_MESSAGES, true],
  [MY_PLACES_MESSAGES, true],
];
