/**
 * Snow on a date, from 30 years of ERA5-Land reanalysis: was there snow on the ground in the morning
 * (2.5 cm or more, the usual "white Christmas" test), and did any snow fall that day?
 */
export const FIRST_YEAR = 1996;
export const LAST_YEAR = 2025;
export const ON_GROUND_M = 0.025;

export interface SnowYear {
  year: number;
  /** Snow depth at 7 am local, metres. */
  depth: number | null;
  /** Snow that fell during the day, cm. */
  fell: number | null;
}

/** One archive response: hourly snow_depth for the day, daily snowfall_sum. */
export function snowYear(
  year: number,
  j: { hourly?: { time: string[]; snow_depth: (number | null)[] }; daily?: { snowfall_sum: (number | null)[] } },
): SnowYear {
  const i = j.hourly?.time.findIndex((t) => t.endsWith('T07:00')) ?? -1;
  return { year, depth: i >= 0 ? (j.hourly!.snow_depth[i] ?? null) : null, fell: j.daily?.snowfall_sum[0] ?? null };
}

export interface SnowOdds {
  years: number;
  onGround: number;
  fell: number;
  /** Most recent year with snow on the ground. */
  lastWhite: number | null;
}

export function snowOdds(ys: SnowYear[]): SnowOdds {
  const known = ys.filter((y) => y.depth != null || y.fell != null);
  const white = known.filter((y) => (y.depth ?? 0) >= ON_GROUND_M);
  return {
    years: known.length,
    onGround: white.length,
    fell: known.filter((y) => (y.fell ?? 0) >= 0.1).length,
    lastWhite: white.length ? Math.max(...white.map((y) => y.year)) : null,
  };
}

/** "12-25" → a valid month-day, or null. 29 February is replaced by 28 February for non-leap years. */
export function parseMonthDay(s: string | null): { month: number; day: number } | null {
  const m = /^(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const month = Number(m[1]),
    day = Number(m[2]);
  const max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return max && day >= 1 && day <= max ? { month, day } : null;
}
export const isoFor = (year: number, month: number, day: number) => {
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const d = month === 2 && day === 29 && !leap ? 28 : day;
  return `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
