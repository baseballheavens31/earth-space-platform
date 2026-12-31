import { bearingDeg, compassWord, distanceKm } from './darkSkySearch';
import type { Fireball } from './serverCopies';

export interface NearFireball extends Fireball {
  km: number;
  /** Direction from the place to the fireball, as a word ("northeast"). */
  dir: string;
}

/** Fireballs with a known location, nearest to (lat, lon) first. */
export function nearestFireballs(list: Fireball[], lat: number, lon: number): NearFireball[] {
  return list
    .filter((f) => f.lat !== null && f.lon !== null)
    .map((f) => ({ ...f, km: distanceKm(lat, lon, f.lat!, f.lon!), dir: compassWord(bearingDeg(lat, lon, f.lat!, f.lon!)) }))
    .sort((a, b) => a.km - b.km);
}

/** Years present in the list, newest first. */
export function fireballYears(list: Fireball[]): number[] {
  return [...new Set(list.map((f) => Number(f.date.slice(0, 4))))].sort((a, b) => b - a);
}

export type FireballSort = 'date' | 'energy' | 'speed' | 'altitude';

/** One year's fireballs (or all when year is null), sorted: newest, most energy, fastest or highest first. */
export function fireballTable(list: Fireball[], year: number | null, sort: FireballSort): Fireball[] {
  const rows = year === null ? [...list] : list.filter((f) => f.date.startsWith(`${year}-`));
  const key = (f: Fireball): number =>
    sort === 'date' ? Date.parse(f.date) : sort === 'energy' ? f.impactKt : sort === 'speed' ? (f.speedKms ?? -1) : (f.altKm ?? -1);
  return rows.sort((a, b) => key(b) - key(a));
}

/** Average number per year over the `years` full years before `currentYear` (years with none count as zero). */
export function averagePerYear(list: Fireball[], currentYear: number, years = 10): number {
  const from = currentYear - years;
  const k = list.filter((f) => {
    const y = Number(f.date.slice(0, 4));
    return y >= from && y < currentYear;
  }).length;
  return k / years;
}
