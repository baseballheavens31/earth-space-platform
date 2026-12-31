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
  /** When the Moon is highest (crosses the meridian) this day, how high and in which direction. */
  high: Date | null;
  highAlt: number | null;
  highAz: number | null;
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
    const hc = A.SearchHourAngle(A.Body.Moon, obs, 0, start, 1);
    const high = hc && hc.time.date < end ? hc.time.date : null;
    const noon = new Date((start.getTime() + end.getTime()) / 2);
    const st = moonState(noon);
    return {
      day: i + 1,
      start,
      rise,
      riseAz: rise ? azimuth(rise, obs) : null,
      set,
      setAz: set ? azimuth(set, obs) : null,
      high,
      highAlt: high && hc ? hc.hor.altitude : null,
      highAz: high && hc ? hc.hor.azimuth : null,
      phase: moonPhaseName(st.phaseAngleDeg),
      illuminated: st.illuminatedFraction,
    };
  });
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type CompassPoint = (typeof POINTS)[number];
export const compass8 = (az: number): CompassPoint => POINTS[Math.round((((az % 360) + 360) % 360) / 45) % 8]!;

/** What the Moon does next from `now`: if it is up, when it is highest and sets; if not, when it rises, is highest and sets. */
export function moonNext(lat: number, lon: number, now: Date) {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Moon, now, obs, true, true);
  const up = A.Horizon(now, obs, eq.ra, eq.dec, 'normal').altitude > 0;
  const rise = up ? null : (A.SearchRiseSet(A.Body.Moon, obs, 1, now, 2)?.date ?? null);
  const from = rise ?? now;
  const hc = A.SearchHourAngle(A.Body.Moon, obs, 0, from, 1);
  const set = A.SearchRiseSet(A.Body.Moon, obs, -1, from, 2)?.date ?? null;
  // Highest only counts if it comes before it sets (otherwise the Moon is already past its highest).
  const high = hc && (!set || hc.time.date < set) ? { at: hc.time.date, alt: hc.hor.altitude, az: hc.hor.azimuth } : null;
  return { up, rise, riseAz: rise ? azimuth(rise, obs) : null, high, set, setAz: set ? azimuth(set, obs) : null };
}
