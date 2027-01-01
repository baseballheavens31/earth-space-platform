/** Batch t07's health and safety-adjacent texts for the native review pack (tools/build-review-pack.ts). */
import { CONJUNCTIONS_MESSAGES } from '../messages/conjunctions';
import { OZONE_MESSAGES } from '../messages/ozone';

type L = 'es' | 'pt' | 'de' | 'fr';
const bright = (m: (typeof CONJUNCTIONS_MESSAGES)['en']) =>
  m.where('X', { when: { day: 'D', clock: '19:00' }, alt: 5, dir: 'W', sep: null, sunAlt: -5 }).replace(/^.*?\.\s/, '');

export const T07_REVIEW: { what: string; en: string | null; get: (l: L) => string | null }[] = [
  {
    what: 'Ozone layer: harmful ultraviolet light',
    en: OZONE_MESSAGES.en.what1,
    get: (l) => OZONE_MESSAGES[l].what1,
  },
  {
    what: 'Ozone layer: everyday sunburn risk',
    en: `${OZONE_MESSAGES.en.uvBefore}${OZONE_MESSAGES.en.uvLink}${OZONE_MESSAGES.en.uvAfter}`,
    get: (l) => `${OZONE_MESSAGES[l].uvBefore}${OZONE_MESSAGES[l].uvLink}${OZONE_MESSAGES[l].uvAfter}`,
  },
  {
    what: 'Planet conjunctions: low in bright twilight, binoculars (the Sun has just set or is about to rise)',
    en: `${bright(CONJUNCTIONS_MESSAGES.en)} ${CONJUNCTIONS_MESSAGES.en.what2}`,
    get: (l) => `${bright(CONJUNCTIONS_MESSAGES[l])} ${CONJUNCTIONS_MESSAGES[l].what2}`,
  },
];
