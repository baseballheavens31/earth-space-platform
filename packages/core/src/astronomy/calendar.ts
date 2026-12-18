/**
 * Solstices, equinoxes and full Moons, computed with astronomy-engine (MIT). No network.
 */
import * as A from 'astronomy-engine';

export interface YearSeasons {
  year: number;
  marchEquinox: Date;
  juneSolstice: Date;
  septemberEquinox: Date;
  decemberSolstice: Date;
}

export function seasonsOf(year: number): YearSeasons {
  const s = A.Seasons(year);
  return {
    year,
    marchEquinox: s.mar_equinox.date,
    juneSolstice: s.jun_solstice.date,
    septemberEquinox: s.sep_equinox.date,
    decemberSolstice: s.dec_solstice.date,
  };
}

export type SeasonEventKey = 'marchEquinox' | 'juneSolstice' | 'septemberEquinox' | 'decemberSolstice';
export const SEASON_EVENT_KEYS: SeasonEventKey[] = ['marchEquinox', 'juneSolstice', 'septemberEquinox', 'decemberSolstice'];

/** The next `count` solstices and equinoxes at or after `from`. */
export function nextSeasonEvents(from: Date, count = 4): { key: SeasonEventKey; time: Date }[] {
  const out: { key: SeasonEventKey; time: Date }[] = [];
  for (let y = from.getUTCFullYear(); out.length < count; y += 1) {
    const s = seasonsOf(y);
    for (const key of SEASON_EVENT_KEYS) if (s[key].getTime() >= from.getTime() && out.length < count) out.push({ key, time: s[key] });
  }
  return out;
}

/** A full Moon closer than this (centre to centre) is called a supermoon here; farther than MICROMOON_KM, a micromoon. */
export const SUPERMOON_KM = 360_000;
export const MICROMOON_KM = 405_000;

export interface FullMoon {
  time: Date;
  /** Earth-Moon distance at full Moon, centre to centre, in km. */
  distanceKm: number;
  size: 'supermoon' | 'micromoon' | null;
}

export function moonDistanceKm(t: Date): number {
  const v = A.GeoMoon(t);
  return Math.hypot(v.x, v.y, v.z) * A.KM_PER_AU;
}

/** The next `count` full Moons after `from`. */
export function fullMoons(from: Date, count = 13): FullMoon[] {
  const out: FullMoon[] = [];
  let t: A.AstroTime | null = A.MakeTime(from);
  while (out.length < count && t) {
    const hit: A.AstroTime | null = A.SearchMoonPhase(180, t, 40);
    if (!hit) break;
    const d = moonDistanceKm(hit.date);
    out.push({ time: hit.date, distanceKm: d, size: d < SUPERMOON_KM ? 'supermoon' : d > MICROMOON_KM ? 'micromoon' : null });
    t = hit.AddDays(1);
  }
  return out;
}

/** Traditional North American full Moon names by month (January first), as popularised by almanacs. */
export const MONTH_MOON_NAMES = [
  'Wolf Moon',
  'Snow Moon',
  'Worm Moon',
  'Pink Moon',
  'Flower Moon',
  'Strawberry Moon',
  'Buck Moon',
  'Sturgeon Moon',
  'Corn Moon',
  "Hunter's Moon",
  'Beaver Moon',
  'Cold Moon',
] as const;

/**
 * Names for a run of full Moons, given each one's calendar month (0 to 11) and year where the viewer is.
 * The Harvest Moon is the full Moon nearest the September equinox; the Hunter's Moon is the next one.
 * A second full Moon in the same calendar month is a Blue Moon.
 */
export function fullMoonNames(moons: { time: Date; month: number; year: number }[]): string[] {
  const harvestIdx = new Map<number, number>();
  for (const year of new Set(moons.map((m) => m.year))) {
    const eq = seasonsOf(year).septemberEquinox.getTime();
    // Search a little wider than the list so the nearest one is found even at the list's edges.
    const near = fullMoons(new Date(eq - 25 * 86_400_000), 2).sort(
      (a, b) => Math.abs(a.time.getTime() - eq) - Math.abs(b.time.getTime() - eq),
    )[0]!;
    harvestIdx.set(year, near.time.getTime());
  }
  const isHarvest = (m: { time: Date; year: number }) =>
    [...harvestIdx.values()].some((t) => Math.abs(t - m.time.getTime()) < 86_400_000);
  return moons.map((m, i) => {
    const prev = moons[i - 1];
    if (prev && prev.month === m.month && prev.year === m.year) return 'Blue Moon';
    if (isHarvest(m)) return 'Harvest Moon';
    // The full Moon after the Harvest Moon is the Hunter's Moon, whichever month it falls in.
    const before = fullMoons(new Date(m.time.getTime() - 35 * 86_400_000), 1)[0];
    if (before && Math.abs(before.time.getTime() - m.time.getTime()) > 86_400_000 && isHarvest({ time: before.time, year: m.year }))
      return "Hunter's Moon";
    return MONTH_MOON_NAMES[m.month] ?? 'Full Moon';
  });
}

/**
 * The moonrise nearest a full Moon (the full Moon rises around sunset) and the moonset after it, at a place.
 * Either can be null near the poles, where the Moon can stay up or down all day.
 */
export function fullMoonRiseSet(fullMoon: Date, lat: number, lon: number): { rise: Date | null; set: Date | null } {
  const obs = new A.Observer(lat, lon, 0);
  const rise = A.SearchRiseSet(A.Body.Moon, obs, +1, A.MakeTime(new Date(fullMoon.getTime() - 15 * 3_600_000)), 1.2);
  const set = A.SearchRiseSet(A.Body.Moon, obs, -1, rise ?? A.MakeTime(fullMoon), 1.2);
  return { rise: rise?.date ?? null, set: set?.date ?? null };
}
