/** Translation batch t05: search titles and descriptions of the translated pages, for `simpleRoutes.ts`. Build-time only. */
import type { Locale } from '../locales';
import { LEAP_SECONDS_MESSAGES } from '../messages/leapSeconds';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?]: every English page of this batch is. */
export const T05_PAGES: [Record<Locale, Meta>, boolean][] = [[LEAP_SECONDS_MESSAGES, true]];

/** Every message object of the batch, for the leftover-English test. */
export const T05_MESSAGES: Record<string, Partial<Record<Locale, unknown>> & { en: unknown }> = {
  leapSeconds: LEAP_SECONDS_MESSAGES,
};

/** Sentences that messages build from values, called with sample values in each language (tests only). */
export const T05_SAMPLES: Record<string, (l: Locale) => string[]> = {
  leapSeconds: (l) => {
    const m = LEAP_SECONDS_MESSAGES[l];
    return [m.lived(1), m.lived(5), m.clocks.gps[1](18), m.clocks.tai[1](37), m.clocksNote(37), m.yearsLabel(2026, 27), m.tableSummary(27)];
  },
};

/** Proper names that stay the same in every language. */
export const T05_FAQ_NAMES = new Set<string>([]);
