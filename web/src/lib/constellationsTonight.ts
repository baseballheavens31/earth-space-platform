import * as A from 'astronomy-engine';
import { sunDay } from '@esi/core/sky';
import type { Constellation } from './constellations';

export interface UpTonight {
  c: Constellation;
  /** Height of the constellation's centre above the horizon, degrees. */
  alt: number;
  /** Compass bearing of the centre, degrees from north. */
  az: number;
  /** When the centre next sets, within a day (null if it never sets from here). */
  sets: Date | null;
}

export interface Tonight {
  /** The moment the list is worked out for: now if it is dark, otherwise an hour and a half after sunset. */
  at: Date;
  now: boolean;
  up: UpTonight[];
}

/** Decide when "tonight" is: now if the Sun is 12° or more below the horizon, else 90 minutes after the next sunset. */
export function tonightMoment(lat: number, lon: number, now: Date): { at: Date; now: boolean } {
  const obs = new A.Observer(lat, lon, 0);
  const sunEq = A.Equator(A.Body.Sun, now, obs, true, true);
  const sunAlt = A.Horizon(now, obs, sunEq.ra, sunEq.dec).altitude;
  if (sunAlt <= -12) return { at: now, now: true };
  const day = sunDay(lat, lon, new Date(now.getTime() - 12 * 3600e3));
  let set = day.sunset && day.sunset > now ? day.sunset : null;
  if (!set) set = sunDay(lat, lon, new Date(now.getTime() + 12 * 3600e3)).sunset;
  // Polar day: no sunset in reach, so use local midnight-ish (12 hours from now).
  return { at: set ? new Date(set.getTime() + 90 * 60e3) : new Date(now.getTime() + 12 * 3600e3), now: false };
}

/** Constellations whose centre is at least `minAlt` degrees up at `at`, highest first. */
export function constellationsUp(list: Constellation[], lat: number, lon: number, at: Date, minAlt = 20): UpTonight[] {
  const obs = new A.Observer(lat, lon, 0);
  const out: UpTonight[] = [];
  for (const c of list) {
    const ra = c.ra / 15;
    const h = A.Horizon(at, obs, ra, c.dec);
    if (h.altitude < minAlt) continue;
    A.DefineStar(A.Body.Star1, ra, c.dec, 1000);
    const sets = A.SearchRiseSet(A.Body.Star1, obs, -1, at, 1);
    out.push({ c, alt: h.altitude, az: h.azimuth, sets: sets?.date ?? null });
  }
  return out.sort((a, b) => b.alt - a.alt);
}

export function constellationsTonight(list: Constellation[], lat: number, lon: number, now: Date): Tonight {
  const t = tonightMoment(lat, lon, now);
  return { ...t, up: constellationsUp(list, lat, lon, t.at) };
}
