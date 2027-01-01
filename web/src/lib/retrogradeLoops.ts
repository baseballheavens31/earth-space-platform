import * as A from 'astronomy-engine';
import { PLANETS, retrogrades } from './batch8';
import { constellationOf } from './skyPairs';

const DAY = 86_400_000;
const conAbbrOf = (b: A.Body, t: Date) => {
  const eq = A.EquatorFromVector(A.GeoVector(b, t, true));
  return A.Constellation(eq.ra, eq.dec).symbol;
};
const HOUR = 3_600_000;
const wrap180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
const lonOf = (b: A.Body, t: number) => A.Ecliptic(A.GeoVector(b, new Date(t), true)).elon;
/** Apparent motion along the ecliptic, degrees per day (negative = retrograde). */
const rate = (b: A.Body, t: number) => wrap180(lonOf(b, t + HOUR) - lonOf(b, t - HOUR)) * 12;

export interface Loop {
  planet: string;
  /** Stationary: the planet stops and turns west (retrograde), then stops and turns east (direct) again. */
  start: Date;
  end: Date;
  days: number;
  /** How far it slides back along the ecliptic, degrees. */
  backDeg: number;
  /** Opposition (outer planets: closest and brightest) or inferior conjunction (Mercury, Venus: between us and the Sun). */
  middle: Date;
  middleKind: 'opposition' | 'inferior conjunction';
  constellation: string;
  /** IAU abbreviation of the constellation, for its name in other languages. */
  conAbbr: string;
}

/** The moment the rate changes sign between two times, by bisection to about a minute. */
function station(b: A.Body, lo: number, hi: number): number {
  const sLo = Math.sign(rate(b, lo));
  for (let i = 0; i < 25 && hi - lo > 60_000; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(rate(b, mid)) === sLo) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Retrograde loops starting between `from` and `from + days` (and any already under way at `from`), with the stationary moments
 * found to the minute rather than the day. Times are as seen from Earth's centre, in geocentric ecliptic longitude of date.
 */
export function retrogradeLoops(from: Date, days: number): Loop[] {
  // Start the day scan early so a loop under way at `from` is seen from its true start.
  const lead = 200;
  const raw = retrogrades(new Date(from.getTime() - lead * DAY), days + lead + 200);
  const out: Loop[] = [];
  for (const r of raw) {
    const b = PLANETS.find((p) => p.name === r.planet)!.body;
    // The day scan flags the first day whose one-day step is backwards (or forwards), so the turn lies within the two days before.
    const s = station(b, r.start.getTime() - 2 * DAY, r.start.getTime() + DAY / 2);
    const e = station(b, r.end.getTime() - 2 * DAY, r.end.getTime() + DAY / 2);
    if (e < from.getTime() || s > from.getTime() + days * DAY) continue;
    // A loop cut off by the end of the scan has no true end.
    if (Math.sign(rate(b, e + 2 * HOUR)) < 0) continue;
    const middle = A.SearchRelativeLongitude(b, 0, new Date(s)).date;
    out.push({
      planet: r.planet,
      start: new Date(s),
      end: new Date(e),
      days: Math.round((e - s) / DAY),
      backDeg: Math.abs(wrap180(lonOf(b, s) - lonOf(b, e))),
      middle,
      middleKind: b === A.Body.Mercury || b === A.Body.Venus ? 'inferior conjunction' : 'opposition',
      constellation: constellationOf(b, middle),
      conAbbr: conAbbrOf(b, middle),
    });
  }
  return out.sort((x, y) => x.start.getTime() - y.start.getTime());
}

/** Planets retrograde at a moment, with the loop each is in. */
export function retrogradeAt(t: Date): Loop[] {
  return retrogradeLoops(t, 1).filter((l) => l.start.getTime() <= t.getTime() && l.end.getTime() > t.getTime());
}
