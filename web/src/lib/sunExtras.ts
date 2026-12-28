/** Extras for the sunrise page: where on the horizon the Sun rises and sets, its noon height, and the seasons. */
import * as A from 'astronomy-engine';

export function sunAzAlt(lat: number, lon: number, at: Date): { az: number; alt: number } {
  const obs = new A.Observer(lat, lon, 0);
  const e = A.Equator(A.Body.Sun, at, obs, true, true);
  const h = A.Horizon(at, obs, e.ra, e.dec, 'normal');
  return { az: h.azimuth, alt: h.altitude };
}

export type SeasonKey = 'march' | 'june' | 'september' | 'december';
/** The next equinox or solstice after `from`. */
export function nextSeason(from: Date): { key: SeasonKey; at: Date } {
  for (const y of [from.getUTCFullYear(), from.getUTCFullYear() + 1]) {
    const s = A.Seasons(y);
    const list: [SeasonKey, Date][] = [
      ['march', s.mar_equinox.date],
      ['june', s.jun_solstice.date],
      ['september', s.sep_equinox.date],
      ['december', s.dec_solstice.date],
    ];
    const hit = list.find(([, d]) => d > from);
    if (hit) return { key: hit[0], at: hit[1] };
  }
  throw new Error('unreachable');
}

/** June and December solstice instants of a year. */
export function solstices(year: number): { june: Date; december: Date } {
  const s = A.Seasons(year);
  return { june: s.jun_solstice.date, december: s.dec_solstice.date };
}

export const POINTS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export const point8 = (az: number) => POINTS8[Math.round((((az % 360) + 360) % 360) / 45) % 8]!;
