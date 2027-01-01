/** Batch t03: search titles and descriptions of its translated pages (read by simpleRoutes). Build-time only. */
import type { Locale } from '../locales';
import { EARTH_LAYERS_MESSAGES } from '../messages/earthLayers';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?] */
export const T03_PAGES: [Record<Locale, Meta>, boolean][] = [[EARTH_LAYERS_MESSAGES, true]];

/** Every message object of the batch, for the leftover-English test. */
export const T03_MESSAGES: Record<string, Record<Locale, unknown>> = {
  earthLayers: EARTH_LAYERS_MESSAGES,
};
