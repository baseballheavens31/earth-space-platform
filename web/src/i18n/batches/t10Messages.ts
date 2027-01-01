/** Batch t10's whole message files, for simpleRoutes (titles and descriptions) and the tests; t10.ts keeps only addresses. */
import type { Locale } from '../locales';
import { SKY_TONIGHT_MESSAGES } from '../messages/skyTonight';
import { SKY_CHART_MESSAGES } from '../messages/skyChart';
import { STARGAZING_MESSAGES } from '../messages/stargazing';
import { SUN_PATH_MESSAGES } from '../messages/sunPath';
import { SOLAR_CYCLE_MESSAGES } from '../messages/solarCycle';
import { STARLINK_MESSAGES } from '../messages/starlink';
import { SPACE_JUNK_MESSAGES } from '../messages/spaceJunk';
import { SPACECRAFT_MESSAGES } from '../messages/spacecraft';

type Meta = { path: string; metaTitle: string; description: string };

/** Message files whose title and description are the search result of each language version. */
export const T10_PAGES: Record<Locale, Meta>[] = [
  SKY_TONIGHT_MESSAGES,
  SKY_CHART_MESSAGES,
  STARGAZING_MESSAGES,
  SUN_PATH_MESSAGES,
  SOLAR_CYCLE_MESSAGES,
  STARLINK_MESSAGES,
  SPACE_JUNK_MESSAGES,
  SPACECRAFT_MESSAGES,
];

/** For simpleRoutes: [messages, English page already listed in routeMeta]. */
export const T10_SIMPLE: [Record<Locale, Meta>, boolean][] = T10_PAGES.map((msgs) => [msgs, true]);
