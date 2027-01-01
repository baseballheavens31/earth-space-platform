/** Batch t03: search titles and descriptions of its translated pages (read by simpleRoutes). Build-time only. */
import type { Locale } from '../locales';
import { EARTH_LAYERS_MESSAGES } from '../messages/earthLayers';
import { QUAKE_SIZE_MESSAGES } from '../messages/quakeSize';
import { EARTH_FROM_SPACE_MESSAGES } from '../messages/earthFromSpace';
import { ELEVATION_MESSAGES } from '../messages/elevation';
import { EL_NINO_MESSAGES } from '../messages/elNino';
import { QUAKE_HISTORY_MESSAGES } from '../messages/quakeHistory';
import { QUAKE_RISK_MESSAGES } from '../messages/quakeRisk';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?] */
export const T03_PAGES: [Record<Locale, Meta>, boolean][] = [
  [EARTH_LAYERS_MESSAGES, true],
  [QUAKE_SIZE_MESSAGES, true],
  [EARTH_FROM_SPACE_MESSAGES, true],
  [ELEVATION_MESSAGES, true],
  [EL_NINO_MESSAGES, true],
  [QUAKE_HISTORY_MESSAGES, true],
  [QUAKE_RISK_MESSAGES, true],
];

/** Every message object of the batch, for the leftover-English test. */
export const T03_MESSAGES: Record<string, Record<Locale, unknown>> = {
  earthLayers: EARTH_LAYERS_MESSAGES,
  quakeSize: QUAKE_SIZE_MESSAGES,
  earthFromSpace: EARTH_FROM_SPACE_MESSAGES,
  elevation: ELEVATION_MESSAGES,
  elNino: EL_NINO_MESSAGES,
  quakeHistory: QUAKE_HISTORY_MESSAGES,
  quakeRisk: QUAKE_RISK_MESSAGES,
};
