/** Search titles and descriptions of translation batch t01, in the shape of lib/simpleRoutes PAGES. Build-time only. */
import type { Locale } from '../locales';
import { ASTEROID_IMPACT_MESSAGES } from '../messages/asteroidImpact';
import { ASTEROIDS_MESSAGES } from '../messages/asteroids';
import { ASTRO_PHOTO_MESSAGES } from '../messages/astrophotography';
import { BAROMETER_MESSAGES } from '../messages/barometer';
import { BRIGHT_SATELLITES_MESSAGES } from '../messages/brightSatellites';
import { BRIGHTEST_STARS_MESSAGES } from '../messages/brightestStars';
import { CARBON_CYCLE_MESSAGES } from '../messages/carbonCycle';
import { CLIMATE_MESSAGES } from '../messages/climate';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?]: every English page here is. */
export const T01_PAGES: [Record<Locale, Meta>, boolean][] = [
  [ASTEROID_IMPACT_MESSAGES, true],
  [ASTRO_PHOTO_MESSAGES, true],
  [BAROMETER_MESSAGES, true],
  [BRIGHT_SATELLITES_MESSAGES, true],
  [BRIGHTEST_STARS_MESSAGES, true],
  [CARBON_CYCLE_MESSAGES, true],
  [ASTEROIDS_MESSAGES, true],
  [CLIMATE_MESSAGES, true],
];
