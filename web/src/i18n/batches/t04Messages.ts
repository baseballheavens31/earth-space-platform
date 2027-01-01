/**
 * Batch t04's whole message files, in the order of t04.ts, for simpleRoutes (titles and descriptions, build
 * time and the site search) and the tests. Kept apart from t04.ts so the route tables stay small.
 */
import type { Locale } from '../locales';
import { EXOPLANET_MESSAGES } from '../messages/exoplanets';
import { FIREBALL_MESSAGES } from '../messages/fireballs';
import { FISHING_MESSAGES } from '../messages/fishingTimes';
import { FOG_MESSAGES } from '../messages/fogVisibility';
import { FOSSIL_MESSAGES } from '../messages/fossils';
import { GLOBAL_TEMP_MESSAGES } from '../messages/globalTemperature';
import { GOLDEN_HOUR_MESSAGES } from '../messages/goldenHour';
import { GW_MESSAGES } from '../messages/gravitationalWaves';
import { GREENLAND_MESSAGES } from '../messages/greenlandMelt';

type Meta = { path: string; metaTitle: string; description: string };

/** Every message object of the batch, for the leftover-English test. */
export const T04_MESSAGES: Record<string, Record<Locale, unknown>> = {
  goldenHour: GOLDEN_HOUR_MESSAGES,
  exoplanets: EXOPLANET_MESSAGES,
  fireballs: FIREBALL_MESSAGES,
  fishingTimes: FISHING_MESSAGES,
  fogVisibility: FOG_MESSAGES,
  fossils: FOSSIL_MESSAGES,
  globalTemperature: GLOBAL_TEMP_MESSAGES,
  gravitationalWaves: GW_MESSAGES,
  greenlandMelt: GREENLAND_MESSAGES,
};

/** For simpleRoutes.ts PAGES: the English pages are already in routeMeta. */
export const T04_SIMPLE: [Record<Locale, Meta>, boolean][] = Object.values(T04_MESSAGES).map((m) => [m as Record<Locale, Meta>, true]);
