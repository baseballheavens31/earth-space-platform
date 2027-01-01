/** Batch t06's translated pages for the prerender list (titles and descriptions from their message files). Build-time only. */
import type { Locale } from '../locales';
import { MOON_DISTANCE_MESSAGES } from '../messages/moonDistance';
import { MOON_MAP_MESSAGES } from '../messages/moonMap';
import { LANDING_SITES_MESSAGES } from '../messages/landingSites';
import { LIGHT_TIME_MESSAGES } from '../messages/lightTime';
import { MILKY_WAY_MESSAGES } from '../messages/milkyWay';
import { MAG_DECLINATION_MESSAGES } from '../messages/magDeclination';
import { METHANE_MESSAGES } from '../messages/methane';
import { MARS_PHOTOS_MESSAGES } from '../messages/marsPhotos';
import { LIGHT_POLLUTION_MESSAGES } from '../messages/lightPollution';
import { METHODOLOGY_MESSAGES } from '../messages/methodology';

type Meta = { path: string; metaTitle: string; description: string };

/** Every message file of this batch; the English pages are already in routeMeta. */
const all = {
  lightPollution: LIGHT_POLLUTION_MESSAGES,
  lightTime: LIGHT_TIME_MESSAGES,
  magDeclination: MAG_DECLINATION_MESSAGES,
  marsPhotos: MARS_PHOTOS_MESSAGES,
  methane: METHANE_MESSAGES,
  methodology: METHODOLOGY_MESSAGES,
  milkyWay: MILKY_WAY_MESSAGES,
  moonDistance: MOON_DISTANCE_MESSAGES,
  landingSites: LANDING_SITES_MESSAGES,
  moonMap: MOON_MAP_MESSAGES,
};
export const T06_MESSAGES = all as unknown as Record<string, Record<Locale, Meta & Record<string, unknown>>>;

export const T06_SIMPLE: [Record<Locale, Meta>, boolean][] = Object.values(T06_MESSAGES).map((m) => [m, true]);
