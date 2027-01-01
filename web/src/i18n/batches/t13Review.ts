/** Safety texts of translation batch t13 for the native review pack (tools/build-review-pack.ts). */
import { ASTRO_CALENDAR_MESSAGES as C } from '../messages/astroCalendar';
import { MY_PLACES_MESSAGES as P } from '../messages/myPlaces';

type L = 'es' | 'pt' | 'de' | 'fr';
type Item = { what: string; en: string | null; get: (l: L) => string | null };

export const T13_REVIEW: Item[] = [
  { what: 'Astronomy calendar: solar eclipse eye safety', en: C.en.words.solarDetail(''), get: (l) => C[l].words.solarDetail('') },
  { what: 'My places: official alerts only in the US', en: P.en.usOnly, get: (l) => P[l].usOnly },
  { what: 'My places: not a warning service', en: P.en.about2((_, t) => t), get: (l) => P[l].about2((_, t) => t) },
];
