/** Search titles and descriptions of batch t07's pages, from their message files (build time only; spread into simpleRoutes). */
import type { Locale } from '../locales';
import { BIRTHDAY_SKY_MESSAGES } from '../messages/birthdaySky';
import { CONJUNCTIONS_MESSAGES } from '../messages/conjunctions';
import { MOON_BIRTHDAY_MESSAGES } from '../messages/moonBirthday';
import { NEAREST_STARS_MESSAGES } from '../messages/nearestStars';
import { NIGHT_SKY_MESSAGES } from '../messages/nightSky';
import { OZONE_MESSAGES } from '../messages/ozone';
import { PAST_ECLIPSES_MESSAGES } from '../messages/pastEclipses';

type Meta = { path: string; metaTitle: string; description: string };

export const T07_MESSAGES = {
  moonBirthday: MOON_BIRTHDAY_MESSAGES,
  birthdaySky: BIRTHDAY_SKY_MESSAGES,
  nearestStars: NEAREST_STARS_MESSAGES,
  nightSky: NIGHT_SKY_MESSAGES,
  pastEclipses: PAST_ECLIPSES_MESSAGES,
  conjunctions: CONJUNCTIONS_MESSAGES,
  ozone: OZONE_MESSAGES,
};

/** Rows for simpleRoutes' PAGES; `true`: the English page is already listed in routeMeta. */
export const T07_SIMPLE: [Record<Locale, Meta>, boolean][] = Object.values(T07_MESSAGES).map((m) => [m as Record<Locale, Meta>, true]);
