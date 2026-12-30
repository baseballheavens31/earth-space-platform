import { seasonsOf, SEASON_EVENT_KEYS } from '@esi/core/calendar';

export type SeasonName = 'spring' | 'summer' | 'autumn' | 'winter';
const NORTH: SeasonName[] = ['spring', 'summer', 'autumn', 'winter']; // starting at the March equinox
const SOUTH: SeasonName[] = ['autumn', 'winter', 'spring', 'summer'];

/** The astronomical season now for a hemisphere, with when it started and ends. */
export function astronomicalSeason(now: Date, lat: number): { name: SeasonName; start: Date; end: Date } {
  const y = now.getUTCFullYear();
  const events = [y - 1, y, y + 1].flatMap((yr) => {
    const s = seasonsOf(yr);
    return SEASON_EVENT_KEYS.map((k, i) => ({ i, t: s[k] }));
  });
  let k = 0;
  while (k < events.length - 1 && events[k + 1]!.t <= now) k++;
  const cur = events[k]!;
  const names = lat >= 0 ? NORTH : SOUTH;
  return { name: names[cur.i]!, start: cur.t, end: events[k + 1]!.t };
}

/** Meteorological season: whole months (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov), flipped south of the equator. */
export function meteorologicalSeason(month1to12: number, lat: number): SeasonName {
  const n: SeasonName =
    month1to12 === 12 || month1to12 <= 2 ? 'winter' : month1to12 <= 5 ? 'spring' : month1to12 <= 8 ? 'summer' : 'autumn';
  if (lat >= 0) return n;
  return ({ winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' } as const)[n];
}

/** Sun's declination (degrees) on a day of the year, from the usual NOAA approximation. */
export function declination(dayOfYear: number): number {
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const d =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  return (d * 180) / Math.PI;
}

/** Approximate day length in hours (sunrise to sunset, with refraction), 0 or 24 in polar night or day. */
export function dayLengthHours(lat: number, dayOfYear: number): number {
  const r = Math.PI / 180;
  const cosH =
    (Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(declination(dayOfYear) * r)) /
    (Math.cos(lat * r) * Math.cos(declination(dayOfYear) * r));
  if (cosH <= -1) return 24;
  if (cosH >= 1) return 0;
  return (2 * Math.acos(cosH)) / r / 15;
}

/** The Sun's height at noon (degrees) for a latitude and declination. */
export const noonAltitude = (lat: number, dec: number) => 90 - Math.abs(lat - dec);
