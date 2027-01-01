import * as A from 'astronomy-engine';
import { sunConstellation } from './birthdaySky';

/**
 * The constellations the Sun passes in front of through the year, by the official IAU boundaries (astronomy-engine):
 * when it enters and leaves each, to the minute. Astronomy only. The sign dates below are the fixed dates astrology
 * uses, shown for comparison because people search for the difference; the page makes no astrology claims.
 */

const DAY = 86_400_000;

export interface Crossing {
  abbr: string;
  name: string;
  /** When the Sun entered this constellation. */
  start: Date;
  /** When it moved into the next one. */
  end: Date;
  days: number;
}

/** The moment between `lo` and `hi` (ms) when the Sun's constellation changes from `from`, to the minute. */
function bisect(lo: number, hi: number, from: string): number {
  while (hi - lo > 30_000) {
    const mid = (lo + hi) / 2;
    if (sunConstellation(new Date(mid)).abbr === from) lo = mid;
    else hi = mid;
  }
  return Math.round(hi / 60_000) * 60_000;
}

/** Every stretch the Sun spends in one constellation that overlaps [from, to). */
export function sunCrossings(from: Date, to: Date): Crossing[] {
  // Start a month early so the first stretch has its true start.
  let t = from.getTime() - 45 * DAY;
  let cur = sunConstellation(new Date(t));
  let start: number | null = null;
  const out: Crossing[] = [];
  while (t < to.getTime() + 45 * DAY) {
    const n = t + DAY;
    const c = sunConstellation(new Date(n));
    if (c.abbr !== cur.abbr) {
      const at = bisect(t, n, cur.abbr);
      if (start !== null) out.push({ abbr: cur.abbr, name: cur.name, start: new Date(start), end: new Date(at), days: (at - start) / DAY });
      start = at;
      cur = c;
    }
    t = n;
  }
  return out.filter((x) => x.end.getTime() > from.getTime() && x.start.getTime() < to.getTime());
}

/** The stretch holding `at`, plus the one after it. */
export function sunNow(at: Date): { now: Crossing; next: Crossing } {
  const list = sunCrossings(new Date(at.getTime() - 40 * DAY), new Date(at.getTime() + 40 * DAY));
  const i = list.findIndex((x) => x.start.getTime() <= at.getTime() && x.end.getTime() > at.getTime());
  return { now: list[i]!, next: list[i + 1]! };
}

/** The constellation on the opposite side of the sky from the Sun: the one highest around midnight. */
export function midnightConstellation(at: Date): { abbr: string; name: string } {
  const eq = A.Equator(A.Body.Sun, at, new A.Observer(0, 0, 0), false, true);
  const ra = (eq.ra + 12) % 24;
  const c = A.Constellation(ra, -eq.dec);
  return { abbr: c.symbol, name: c.name };
}

/** The twelve signs' traditional (tropical) dates, month-day, start inclusive, in astrology's usual order. */
export const SIGNS: { sign: string; abbr: string; from: [number, number]; to: [number, number] }[] = [
  { sign: 'Aries', abbr: 'Ari', from: [3, 21], to: [4, 19] },
  { sign: 'Taurus', abbr: 'Tau', from: [4, 20], to: [5, 20] },
  { sign: 'Gemini', abbr: 'Gem', from: [5, 21], to: [6, 20] },
  { sign: 'Cancer', abbr: 'Cnc', from: [6, 21], to: [7, 22] },
  { sign: 'Leo', abbr: 'Leo', from: [7, 23], to: [8, 22] },
  { sign: 'Virgo', abbr: 'Vir', from: [8, 23], to: [9, 22] },
  { sign: 'Libra', abbr: 'Lib', from: [9, 23], to: [10, 22] },
  { sign: 'Scorpio', abbr: 'Sco', from: [10, 23], to: [11, 21] },
  { sign: 'Sagittarius', abbr: 'Sgr', from: [11, 22], to: [12, 21] },
  { sign: 'Capricorn', abbr: 'Cap', from: [12, 22], to: [1, 19] },
  { sign: 'Aquarius', abbr: 'Aqr', from: [1, 20], to: [2, 18] },
  { sign: 'Pisces', abbr: 'Psc', from: [2, 19], to: [3, 20] },
];

/** The traditional sign for a calendar month and day. */
export function signFor(month: number, day: number): (typeof SIGNS)[number] {
  const k = month * 100 + day;
  return (
    SIGNS.find((s) => {
      const a = s.from[0] * 100 + s.from[1];
      const b = s.to[0] * 100 + s.to[1];
      return a <= b ? k >= a && k <= b : k >= a || k <= b;
    }) ?? SIGNS[9]!
  );
}

/** The constellation the Sun was in on a calendar date (at noon UTC), and the traditional sign for that date. */
export function dateCheck(y: number, m: number, d: number): { con: { abbr: string; name: string }; sign: (typeof SIGNS)[number]; same: boolean } {
  const con = sunConstellation(new Date(Date.UTC(y, m - 1, d, 12)));
  const sign = signFor(m, d);
  return { con, sign, same: con.abbr === sign.abbr };
}
