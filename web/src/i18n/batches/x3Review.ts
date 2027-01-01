/** Hazard wording added in batch x3 (the asteroid distance scale) for docs/native-review.md (tools/build-review-pack.ts). */
import { ASTEROIDS_MESSAGES } from '../messages/asteroids';

type L = 'es' | 'pt' | 'de' | 'fr';
const term = (l: 'en' | L, i: number) => ASTEROIDS_MESSAGES[l].close.terms[i]!.join(': ');
export const X3_REVIEW: { what: string; en: string | null; get: (l: L) => string | null }[] = [
  { what: 'Asteroids: what “potentially hazardous” means (a label, not a warning)', en: term('en', 0), get: (l) => term(l, 0) },
  { what: 'Asteroids: near-Earth objects and the damage they could cause', en: term('en', 1), get: (l) => term(l, 1) },
  { what: 'Asteroids: the Torino scale colours', en: term('en', 3), get: (l) => term(l, 3) },
];
