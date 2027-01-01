/** Translation batch t08: search titles and descriptions of the translated pages, in the shape simpleRoutes.ts reads. Build-time only. */
import type { Locale } from '../locales';
import { PLANET_WEIGHT_MESSAGES } from '../messages/planetWeight';
import { MNEMONIC_MESSAGES } from '../messages/mnemonic';
import { ALIGNMENT_MESSAGES } from '../messages/alignment';
import { PLANETS_NOW_MESSAGES } from '../messages/planetsNow';
import { K_INDEX_MESSAGES } from '../messages/kIndex';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?] */
export const T08_PAGES: [Record<Locale, Meta>, boolean][] = [
  [PLANET_WEIGHT_MESSAGES, true],
  [MNEMONIC_MESSAGES, true],
  [ALIGNMENT_MESSAGES, true],
  [PLANETS_NOW_MESSAGES, true],
  [K_INDEX_MESSAGES, true],
];
