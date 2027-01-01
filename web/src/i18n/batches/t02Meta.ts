/** Translation batch t02: search titles and descriptions, from each page's message file. Build-time only. */
import type { Locale } from '../locales';
import { DEW_POINT_MESSAGES } from '../messages/dewPoint';
import { CLOUD_TYPES_MESSAGES } from '../messages/cloudTypes';
import { CLIMATE_NORMALS_MESSAGES } from '../messages/climateNormals';
import { DAY_NIGHT_MESSAGES } from '../messages/dayNight';
import { COSMIC_MESSAGES } from '../messages/cosmicTimeline';
import { COMETS_MESSAGES } from '../messages/comets';
import { DEEP_SKY_MESSAGES } from '../messages/deepSky';
import { DARK_SKY_MESSAGES } from '../messages/darkSky';
import { FELT_IT_MESSAGES } from '../messages/feltIt';
import { CORAL_MESSAGES } from '../messages/coral';

type Meta = { path: string; metaTitle: string; description: string };

/** Every message set, for the checks in t02.test.ts. */
export const T02_MESSAGES = {
  dewPoint: DEW_POINT_MESSAGES,
  cloudTypes: CLOUD_TYPES_MESSAGES,
  climateNormals: CLIMATE_NORMALS_MESSAGES,
  dayNight: DAY_NIGHT_MESSAGES,
  cosmic: COSMIC_MESSAGES,
  comets: COMETS_MESSAGES,
  deepSky: DEEP_SKY_MESSAGES,
  darkSky: DARK_SKY_MESSAGES,
  feltIt: FELT_IT_MESSAGES,
  coral: CORAL_MESSAGES,
};

/** [messages, English page already listed in routeMeta?] Every English page here is in routeMeta already. */
export const T02_META: [Record<Locale, Meta>, boolean][] = Object.values(T02_MESSAGES).map((m) => [m as Record<Locale, Meta>, true]);
