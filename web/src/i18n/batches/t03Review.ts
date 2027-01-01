/** Batch t03: safety and health texts for the native review pack (tools/build-review-pack.ts). */
import { ELEVATION_MESSAGES } from '../messages/elevation';
import { QUAKE_RISK_MESSAGES } from '../messages/quakeRisk';
import { QUAKE_SIZE_MESSAGES } from '../messages/quakeSize';
import { QUAKE_HISTORY_MESSAGES } from '../messages/quakeHistory';

type L = 'es' | 'pt' | 'de' | 'fr';
type Item = { what: string; en: string | null; get: (l: L) => string | null };

export const T03_REVIEW: Item[] = [
  { what: 'Earthquake risk: what to do (drop, cover, hold on)', en: QUAKE_RISK_MESSAGES.en.what, get: (l) => QUAKE_RISK_MESSAGES[l].what },
  {
    what: 'Earthquake risk FAQ: what to do in an earthquake (tsunami: move to high ground)',
    en: 'Drop to your hands and knees, take cover under a sturdy table or against an inside wall away from windows, and hold on until the shaking stops. Do not run outside during shaking. If you are in bed, stay there and cover your head with a pillow. On the coast, if the shaking is strong or long, move to high ground afterwards in case of a tsunami.',
    get: (l) => QUAKE_RISK_MESSAGES[l].faq[1]!.a,
  },
  {
    what: 'Earthquake risk FAQ: am I in an earthquake zone (translations add a pointer to the national authority or zones; check it)',
    en: null,
    get: (l) => QUAKE_RISK_MESSAGES[l].faq[0]!.a,
  },
  { what: 'Earthquake risk: design-category sentences', en: null, get: (l) => Object.entries(QUAKE_RISK_MESSAGES[l].sdc).map(([k, v]) => `${k}: ${v.text}`).join(' ') },
  { what: 'Earthquake risk: shaking intensity words (I to X)', en: QUAKE_RISK_MESSAGES.en.mmi.join('; '), get: (l) => QUAKE_RISK_MESSAGES[l].mmi.join('; ') },
  { what: 'Earthquake risk: odds are not a forecast', en: QUAKE_RISK_MESSAGES.en.oddsNote, get: (l) => QUAKE_RISK_MESSAGES[l].oddsNote },
  {
    what: 'Earthquake size comparer: typical effects by magnitude',
    en: Object.values(QUAKE_SIZE_MESSAGES.en.classes).map((c) => `${c.label}: ${c.effects}`).join(' '),
    get: (l) => Object.values(QUAKE_SIZE_MESSAGES[l].classes).map((c) => `${c.label}: ${c.effects}`).join(' '),
  },
  { what: 'Earthquake history: past quakes are not a forecast', en: QUAKE_HISTORY_MESSAGES.en.about, get: (l) => QUAKE_HISTORY_MESSAGES[l].about },
  {
    what: 'Elevation FAQ: altitude sickness',
    en: 'Some people feel it from about 2,500 m (8,000 ft). Going up slowly and drinking water helps; going down is the cure for serious symptoms.',
    get: (l) => ELEVATION_MESSAGES[l].faq[2]!.a,
  },
  { what: 'Elevation: near sea level (coastal flooding)', en: ELEVATION_MESSAGES.en.nearSea, get: (l) => ELEVATION_MESSAGES[l].nearSea },
];
