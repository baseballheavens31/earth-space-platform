/** Batch t06's safety-sensitive texts for the native review pack (tools/build-review-pack.ts). */
import { METHODOLOGY_MESSAGES } from '../messages/methodology';
import { LIGHT_POLLUTION_MESSAGES } from '../messages/lightPollution';

type L = 'es' | 'pt' | 'de' | 'fr';
const EN_WARN = 'Not an official warning system';
const warn = (l: 'en' | L) => {
  const i = METHODOLOGY_MESSAGES.en.sections.findIndex((s) => s.title === EN_WARN);
  return METHODOLOGY_MESSAGES[l].sections[i]!.paras!.join(' ');
};
const tsunami = (l: 'en' | L) => {
  const i = METHODOLOGY_MESSAGES.en.sections.findIndex((s) => s.title === 'Known limitations');
  return METHODOLOGY_MESSAGES[l].sections[i]!.items![3]!.t;
};

export const T06_REVIEW: { what: string; en: string | null; get: (l: L) => string | null }[] = [
  { what: 'Sources and methodology: not an official warning system', en: warn('en'), get: (l) => warn(l) },
  { what: 'Sources and methodology: what the tsunami flag means', en: tsunami('en'), get: (l) => tsunami(l) },
  {
    what: 'Light pollution: check the dark-sky spot before you go',
    en: LIGHT_POLLUTION_MESSAGES.en.straightNote,
    get: (l) => LIGHT_POLLUTION_MESSAGES[l].straightNote,
  },
];
