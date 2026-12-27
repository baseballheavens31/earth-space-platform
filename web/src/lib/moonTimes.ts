/** Moonrise, moonset and phase for each day of a month, at a place. */
import * as A from 'astronomy-engine';
import { moonPhaseName, moonState } from '@esi/core/sky';

export interface MoonDay {
  day: number;
  start: Date;
  rise: Date | null;
  /** Compass bearing of moonrise, degrees from north. */
  riseAz: number | null;
  set: Date | null;
  setAz: number | null;
  /** At local noon. */
  phase: string;
  illuminated: number;
}

function azimuth(at: Date, obs: A.Observer): number {
  const eq = A.Equator(A.Body.Moon, at, obs, true, true);
  return A.Horizon(at, obs, eq.ra, eq.dec, 'normal').azimuth;
}

/**
 * `starts` are the local midnights of each day plus the following midnight (length = days + 1).
 * A rise or set after the next midnight belongs to the next day, so that day shows none.
 */
export function moonMonth(lat: number, lon: number, starts: Date[]): MoonDay[] {
  const obs = new A.Observer(lat, lon, 0);
  return starts.slice(0, -1).map((start, i) => {
    const end = starts[i + 1]!;
    const span = (end.getTime() - start.getTime()) / 86_400_000;
    const find = (dir: 1 | -1) => {
      const t = A.SearchRiseSet(A.Body.Moon, obs, dir, start, span)?.date ?? null;
      return t && t < end ? t : null;
    };
    const rise = find(1);
    const set = find(-1);
    const noon = new Date((start.getTime() + end.getTime()) / 2);
    const st = moonState(noon);
    return {
      day: i + 1,
      start,
      rise,
      riseAz: rise ? azimuth(rise, obs) : null,
      set,
      setAz: set ? azimuth(set, obs) : null,
      phase: moonPhaseName(st.phaseAngleDeg),
      illuminated: st.illuminatedFraction,
    };
  });
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type CompassPoint = (typeof POINTS)[number];
export const compass8 = (az: number): CompassPoint => POINTS[Math.round((((az % 360) + 360) % 360) / 45) % 8]!;
