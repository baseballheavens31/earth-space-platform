/**
 * Batch t09's whole message files, for simpleRoutes (titles and descriptions), the review pack and the tests.
 * Kept apart from t09.ts so the route, menu and home-page tables stay small.
 */
import type { Locale } from '../locales';
import { LAUNCHES_MESSAGES } from '../messages/launches';
import { RETROGRADE_MESSAGES } from '../messages/retrograde';
import { RING_OF_FIRE_MESSAGES } from '../messages/ringOfFire';
import { SEASONS_MESSAGES } from '../messages/seasons';
import { SHADOW_LENGTH_MESSAGES } from '../messages/shadowLength';

type Meta = { path: string; metaTitle: string; description: string };
const ALL: [string, Record<Locale, Meta>][] = [
  ['retrograde', RETROGRADE_MESSAGES],
  ['shadowLength', SHADOW_LENGTH_MESSAGES],
  ['seasons', SEASONS_MESSAGES],
  ['ringOfFire', RING_OF_FIRE_MESSAGES],
  ['launches', LAUNCHES_MESSAGES],
];

/** For simpleRoutes.ts: the English pages are already in routeMeta. */
export const T09_PAGES: [Record<Locale, Meta>, boolean][] = ALL.map(([, m]) => [m, true]);

/** For the leftover-English test in i18n.test.ts. */
export const T09_MESSAGES: [string, Record<Locale, unknown>][] = ALL;

type ReviewLocale = Exclude<Locale, 'en'>;
/** Safety wording for docs/native-review.md (tools/build-review-pack.ts). */
export const T09_REVIEW: { what: string; en: string | null; get: (l: ReviewLocale) => string | null }[] = [
  {
    what: 'Shadow length: sunburn rule of thumb',
    en: SHADOW_LENGTH_MESSAGES.en.how[1],
    get: (l) => SHADOW_LENGTH_MESSAGES[l].how[1],
  },
  { what: 'Ring of Fire: tsunamis', en: RING_OF_FIRE_MESSAGES.en.tsunami, get: (l) => RING_OF_FIRE_MESSAGES[l].tsunami },
  {
    what: 'Rocket launches: times slip, check before travelling',
    en: LAUNCHES_MESSAGES.en.credit,
    get: (l) => LAUNCHES_MESSAGES[l].credit,
  },
];
