/** Best month to visit: ten years of ERA5 daily weather (2016-2025), averaged by calendar month. */
export const FROM = '2016-01-01';
export const TO = '2025-12-31';
export type Taste = 'cool' | 'mild' | 'warm';
/** Daily mean dew point from which the air feels muggy, as WeatherSpark and NOAA guidance use (°C). */
export const MUGGY_DEW_POINT = 16;

export interface MonthWeather {
  month: number; // 1-12
  high: number;
  low: number;
  /** Days a month with 1 mm of rain or more. */
  wetDays: number;
  /** Hours of sunshine a day. */
  sun: number;
  /** Average rain and snow (as water) in the whole month, mm. */
  rain: number;
  /** Hours of daylight a day. */
  daylight: number | null;
  /** Share of days that feel muggy (daily mean dew point at or above MUGGY_DEW_POINT), 0-1; null without data. */
  muggy: number | null;
  score: number;
}

/** Points for comfort, out of 10: temperature counts for half, dryness and sunshine a quarter each. */
export function monthScore(high: number, wetDays: number, sun: number, taste: Taste): number {
  const [lo, hi] = taste === 'cool' ? [10, 18] : taste === 'mild' ? [18, 26] : [24, 32];
  const off = high < lo ? lo - high : high > hi ? high - hi : 0;
  const temp = Math.max(0, 5 - off * 0.5);
  const dry = Math.max(0, 2.5 * (1 - wetDays / 15));
  const sunny = Math.min(2.5, (sun / 9) * 2.5);
  return Math.round((temp + dry + sunny) * 10) / 10;
}

export function monthlyWeather(
  d: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
    sunshine_duration: (number | null)[];
    daylight_duration?: (number | null)[];
    dew_point_2m_mean?: (number | null)[];
  },
  taste: Taste,
): MonthWeather[] {
  const acc = Array.from({ length: 12 }, () => ({
    hi: [] as number[],
    lo: [] as number[],
    wet: 0,
    days: 0,
    sun: [] as number[],
    mm: 0,
    light: [] as number[],
    dew: 0,
    dewDays: 0,
  }));
  d.time.forEach((t, i) => {
    const a = acc[Number(t.slice(5, 7)) - 1]!;
    const hi = d.temperature_2m_max[i],
      lo = d.temperature_2m_min[i],
      p = d.precipitation_sum[i],
      s = d.sunshine_duration[i];
    if (hi != null) a.hi.push(hi);
    if (lo != null) a.lo.push(lo);
    if (p != null) {
      a.days++;
      a.mm += p;
      if (p >= 1) a.wet++;
    }
    const dl = d.daylight_duration?.[i];
    if (dl != null) a.light.push(dl / 3600);
    const dp = d.dew_point_2m_mean?.[i];
    if (dp != null) {
      a.dewDays++;
      if (dp >= MUGGY_DEW_POINT) a.dew++;
    }
    if (s != null) a.sun.push(s / 3600);
  });
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / (x.length || 1);
  return acc.map((a, i) => {
    const daysInMonth = new Date(Date.UTC(2023, i + 1, 0)).getUTCDate();
    const wetDays = a.days ? (a.wet / a.days) * daysInMonth : 0;
    const high = mean(a.hi),
      low = mean(a.lo),
      sun = mean(a.sun);
    return {
      month: i + 1,
      high,
      low,
      wetDays,
      sun,
      rain: a.days ? (a.mm / a.days) * daysInMonth : 0,
      daylight: a.light.length ? mean(a.light) : null,
      muggy: a.dewDays ? a.dew / a.dewDays : null,
      score: monthScore(high, wetDays, sun, taste),
    };
  });
}

/** Months within half a point of the best score. */
export const bestMonths = (ms: MonthWeather[]) => {
  const top = Math.max(...ms.map((m) => m.score));
  return ms.filter((m) => m.score >= top - 0.5).map((m) => m.month);
};
