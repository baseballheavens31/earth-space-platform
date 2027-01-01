/** Safety-sensitive texts of batch t01 for docs/native-review.md (tools/build-review-pack.ts). */
import { ASTEROID_IMPACT_MESSAGES } from '../messages/asteroidImpact';
import { ASTEROIDS_MESSAGES } from '../messages/asteroids';
import { BAROMETER_MESSAGES } from '../messages/barometer';

type L = 'es' | 'pt' | 'de' | 'fr';
export const T01_REVIEW: { what: string; en: string | null; get: (l: L) => string | null }[] = [
  { what: 'Asteroids: no known threat', en: ASTEROIDS_MESSAGES.en.defense.noThreat, get: (l) => ASTEROIDS_MESSAGES[l].defense.noThreat },
  { what: 'Asteroids: a close approach is not an impact', en: ASTEROIDS_MESSAGES.en.notImpact.join(''), get: (l) => ASTEROIDS_MESSAGES[l].notImpact.join('') },
  { what: 'Asteroid impact calculator: method and disclaimer', en: ASTEROID_IMPACT_MESSAGES.en.method, get: (l) => ASTEROID_IMPACT_MESSAGES[l].method },
  { what: 'Barometer: storm warning from a sharp pressure drop', en: BAROMETER_MESSAGES.en.sharpDrop('5', 'Friday 3 PM', ''), get: (l) => BAROMETER_MESSAGES[l].sharpDrop('5', '…', '15:00') },
];
