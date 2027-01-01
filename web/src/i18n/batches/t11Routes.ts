/** Translation batch t11: search title and description of each page, per language, for simpleRoutes.ts. Build-time only. */
import type { Locale } from '../locales';
import { SUN_TODAY_MESSAGES } from '../messages/sunToday';
import { PLANET_SUNRISE_MESSAGES } from '../messages/planetSunrise';
import { TELESCOPE_MESSAGES } from '../messages/telescope';
import { VEI_MESSAGES } from '../messages/vei';
import { PLATES_MESSAGES } from '../messages/plates';
import { UV_MESSAGES } from '../messages/uvIndex';
import { TSUNAMI_MESSAGES } from '../messages/tsunamis';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?]: every English page here is. */
export const T11_PAGES: [Record<Locale, Meta>, boolean][] = [
  [SUN_TODAY_MESSAGES, true],
  [PLANET_SUNRISE_MESSAGES, true],
  [TELESCOPE_MESSAGES, true],
  [VEI_MESSAGES, true],
  [PLATES_MESSAGES, true],
  [UV_MESSAGES, true],
  [TSUNAMI_MESSAGES, true],
];

/** Every message object of the batch, for the leftover-English test. */
export const T11_MESSAGES = {
  sunToday: SUN_TODAY_MESSAGES,
  planetSunrise: PLANET_SUNRISE_MESSAGES,
  telescope: TELESCOPE_MESSAGES,
  vei: VEI_MESSAGES,
  plates: PLATES_MESSAGES,
  uvIndex: UV_MESSAGES,
  tsunamis: TSUNAMI_MESSAGES,
};
