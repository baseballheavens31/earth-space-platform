/** Translation batch t11: safety and health texts for the native review pack (tools/build-review-pack.ts). */
import { SUN_TODAY_MESSAGES } from '../messages/sunToday';
import { UV_MESSAGES } from '../messages/uvIndex';
import { TSUNAMI_MESSAGES } from '../messages/tsunamis';
import { uvCategory } from '@esi/core';

type Lang = 'es' | 'pt' | 'de' | 'fr';
export type ReviewItem = { what: string; en: string | null; get: (l: Lang) => string | null };

const UV_SAMPLES = [1, 4, 6, 9, 11];
const bands = ['low', 'moderate', 'high', 'veryHigh', 'extreme'] as const;

export const T11_REVIEW: ReviewItem[] = [
  { what: 'Sun today: never look at the Sun', en: SUN_TODAY_MESSAGES.en.safety, get: (l) => SUN_TODAY_MESSAGES[l].safety },
  { what: 'Sun today: FAQ, is it safe to look at the Sun', en: null, get: (l) => `${SUN_TODAY_MESSAGES[l].faq[1]!.q} ${SUN_TODAY_MESSAGES[l].faq[1]!.a}` },
  {
    what: 'UV index: what each level means (WHO scale)',
    en: UV_SAMPLES.map((u) => `${uvCategory(u).label}: ${uvCategory(u).advice}`).join(' '),
    get: (l) => bands.map((b) => `${UV_MESSAGES[l].bands[b].label}: ${UV_MESSAGES[l].bands[b].advice}`).join(' '),
  },
  { what: 'UV index: time to burn, sunscreen and medicines', en: UV_MESSAGES.en.burnNote, get: (l) => UV_MESSAGES[l].burnNote },
  { what: 'UV index: burning in under 15 minutes, hazy days', en: UV_MESSAGES.en.scale, get: (l) => UV_MESSAGES[l].scale },
  { what: 'UV index: FAQ, sunburn on a cloudy day', en: null, get: (l) => `${UV_MESSAGES[l].faq[1]!.q} ${UV_MESSAGES[l].faq[1]!.a}` },
  {
    what: 'Tsunamis: natural warnings, move to high ground',
    en: `${TSUNAMI_MESSAGES.en.naturalHeading} ${TSUNAMI_MESSAGES.en.natural}`,
    get: (l) => `${TSUNAMI_MESSAGES[l].naturalHeading} ${TSUNAMI_MESSAGES[l].natural}`,
  },
  {
    what: 'Tsunamis: what the alerts mean (warning, advisory, watch, information statement)',
    en: TSUNAMI_MESSAGES.en.means.map((x) => `${x.term}: ${x.text}`).join(' '),
    get: (l) => TSUNAMI_MESSAGES[l].means.map((x) => `${x.term}: ${x.text}`).join(' '),
  },
  {
    what: 'Tsunamis: alert level names',
    en: Object.values(TSUNAMI_MESSAGES.en.levelLabel).join('; '),
    get: (l) => Object.values(TSUNAMI_MESSAGES[l].levelLabel).join('; '),
  },
  { what: 'Tsunamis: FAQ, warning signs', en: null, get: (l) => `${TSUNAMI_MESSAGES[l].faq[2]!.q} ${TSUNAMI_MESSAGES[l].faq[2]!.a}` },
  { what: 'Tsunamis: the “under the sea” flag does not mean a tsunami', en: TSUNAMI_MESSAGES.en.flagNote, get: (l) => TSUNAMI_MESSAGES[l].flagNote },
];
