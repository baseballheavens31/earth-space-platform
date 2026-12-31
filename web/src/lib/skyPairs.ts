import * as A from 'astronomy-engine';
import { PLANETS } from './batch8';

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Planets bright enough to see without binoculars; Uranus and Neptune need them. */
export const NAKED_EYE = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const FAINT = new Set(['Uranus', 'Neptune']);

export type Sky = 'evening' | 'morning';

export interface Pairing {
  date: Date;
  a: string;
  b: string;
  /** Separation as seen from Earth's centre, degrees. */
  sepDeg: number;
  /** Angle of the pair from the Sun, degrees: under about 15° it is lost in the glare. */
  sunDeg: number;
  /** East of the Sun sets after it (evening sky); west of it rises before it (morning sky). */
  sky: Sky;
  constellation: string;
  magA: number;
  magB: number;
  /** Either body is Uranus or Neptune, or fainter than magnitude 6: binoculars needed. */
  binoculars: boolean;
}

const bodyOf = (name: string): A.Body => (name === 'Moon' ? A.Body.Moon : PLANETS.find((p) => p.name === name)!.body);
const geo = (b: A.Body, t: Date) => A.GeoVector(b, t, true);
const wrap180 = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;

/** Which side of the Sun a body is on, by ecliptic longitude. */
export function skySide(b: A.Body, t: Date): Sky {
  const d = wrap180(A.Ecliptic(geo(b, t)).elon - A.Ecliptic(geo(A.Body.Sun, t)).elon);
  return d > 0 ? 'evening' : 'morning';
}

/** The constellation a body is in (IAU boundaries). */
export function constellationOf(b: A.Body, t: Date): string {
  const eq = A.EquatorFromVector(geo(b, t));
  return A.Constellation(eq.ra, eq.dec).name;
}

function describe(a: string, b: string, t: Date, sepDeg: number): Pairing {
  const ba = bodyOf(a), bb = bodyOf(b);
  // The planet (not the Moon) decides the glare, the side of the Sun and the constellation.
  const p = a === 'Moon' ? bb : ba;
  const magA = A.Illumination(ba, t).mag;
  const magB = A.Illumination(bb, t).mag;
  return {
    date: t,
    a,
    b,
    sepDeg,
    sunDeg: A.AngleBetween(geo(p, t), geo(A.Body.Sun, t)),
    sky: skySide(p, t),
    constellation: constellationOf(p, t),
    magA,
    magB,
    binoculars: FAINT.has(a) || FAINT.has(b) || Math.max(magA, magB) > 6,
  };
}

/**
 * Close approaches between pairs of planets over `days` from `from`, as seen from Earth's centre: daily minima of the separation
 * refined to the hour. `ids` chooses the planets (naked-eye ones by default).
 */
export function planetPairings(from: Date, days: number, maxSep = 5, ids: string[] = NAKED_EYE): Pairing[] {
  const list = PLANETS.filter((p) => ids.includes(p.id));
  const out: Pairing[] = [];
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const pa = list[i]!, pb = list[j]!;
      const sep = (t: Date) => A.AngleBetween(geo(pa.body, t), geo(pb.body, t));
      let s2 = Infinity, s1 = Infinity;
      for (let d = 0; d <= days; d++) {
        const s = sep(new Date(from.getTime() + d * DAY));
        if (d >= 2 && s1 < s2 && s1 <= s && s1 <= maxSep) {
          const t0 = from.getTime() + (d - 1) * DAY;
          let best = { t: t0, s: s1 };
          for (let h = -24; h <= 24; h++) {
            const sh = sep(new Date(t0 + h * HOUR));
            if (sh < best.s) best = { t: t0 + h * HOUR, s: sh };
          }
          out.push(describe(pa.name, pb.name, new Date(best.t), best.s));
        }
        s2 = s1;
        s1 = s;
      }
    }
  return out.sort((x, y) => x.date.getTime() - y.date.getTime());
}

/** The Moon passing planets, every three hours refined to ten minutes, as seen from Earth's centre. */
export function moonPasses(from: Date, days: number, maxSep = 3, ids: string[] = NAKED_EYE): Pairing[] {
  const out: Pairing[] = [];
  const step = 3 * HOUR;
  const steps = Math.ceil((days * DAY) / step);
  for (const p of PLANETS.filter((x) => ids.includes(x.id))) {
    const sep = (t: number) => A.AngleBetween(geo(A.Body.Moon, new Date(t)), geo(p.body, new Date(t)));
    let s2 = Infinity, s1 = Infinity;
    for (let k = 0; k <= steps; k++) {
      const s = sep(from.getTime() + k * step);
      if (k >= 2 && s1 < s2 && s1 <= s && s1 <= maxSep) {
        const t0 = from.getTime() + (k - 1) * step;
        let best = { t: t0, s: s1 };
        for (let m = -180; m <= 180; m += 10) {
          const sm = sep(t0 + m * 60_000);
          if (sm < best.s) best = { t: t0 + m * 60_000, s: sm };
        }
        out.push(describe('Moon', p.name, new Date(best.t), best.s));
      }
      s2 = s1;
      s1 = s;
    }
  }
  return out.sort((x, y) => x.date.getTime() - y.date.getTime());
}

export interface View {
  /** The best moment to look: the pair highest while the Sun is at least 4° down. */
  time: Date;
  /** The Sun's height then: above about −9° the sky is still bright twilight. */
  sunAlt: number;
  /** Height of the lower of the two, degrees. */
  alt: number;
  /** Compass bearing of the pair, degrees. */
  az: number;
  /** Separation from this place at that moment (matters for the Moon, which is near enough to shift with your position). */
  sepDeg: number;
}

/**
 * Where and when to look for a pairing from a place: within 14 hours either side of the closest moment, every 10 minutes, the time
 * the lower of the two bodies is highest while the Sun is at least 4° below the horizon (bright planets show in twilight that deep).
 * Null when the pair never gets 3° up in a dark enough sky from there.
 */
export function bestView(lat: number, lon: number, c: Pick<Pairing, 'date' | 'a' | 'b'>): View | null {
  const obs = new A.Observer(lat, lon, 0);
  const ba = bodyOf(c.a), bb = bodyOf(c.b);
  const hor = (b: A.Body, t: Date) => {
    const eq = A.Equator(b, t, obs, true, true);
    return { h: A.Horizon(t, obs, eq.ra, eq.dec, 'normal'), v: eq.vec };
  };
  let best: View | null = null;
  for (let m = -14 * 60; m <= 14 * 60; m += 10) {
    const t = new Date(c.date.getTime() + m * 60_000);
    const sunAlt = hor(A.Body.Sun, t).h.altitude;
    if (sunAlt > -4) continue;
    const x = hor(ba, t), y = hor(bb, t);
    const alt = Math.min(x.h.altitude, y.h.altitude);
    if (alt < 3) continue;
    if (!best || alt > best.alt) best = { time: t, sunAlt, alt, az: (x.h.azimuth + wrap180(y.h.azimuth - x.h.azimuth) / 2 + 360) % 360, sepDeg: A.AngleBetween(x.v, y.v) };
  }
  return best;
}

/** Separation in words: arc-minutes under a degree, compared with the full Moon (about half a degree). */
export function sepWords(deg: number): string {
  if (deg < 1) {
    const am = Math.round(deg * 60);
    return `${am} arc-minutes apart (${deg < 0.5 ? 'less than the width of the full Moon' : 'about one to two Moon-widths'})`;
  }
  return `${deg.toFixed(1)}° apart (${deg < 2 ? 'about a finger’s width at arm’s length' : `about ${Math.round(deg)} fingers’ width at arm’s length`})`;
}
