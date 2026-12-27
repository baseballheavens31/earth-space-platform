/**
 * Sunset colour forecast: a photographers' rule of thumb applied to forecast cloud layers at sunset.
 * Colour needs sunlight to reach the horizon (few low clouds) and clouds higher up to catch it.
 */
export type SunsetLevel = 'poor' | 'fair' | 'good' | 'great';
export type SunsetReason = 'rain' | 'lowDeck' | 'clear' | 'canvas' | 'someCloud' | 'mixed';

export interface SunsetSky {
  low: number;
  mid: number;
  high: number;
  /** mm in the sunset hour */
  rain: number;
}

export function rateSunset(s: SunsetSky): { level: SunsetLevel; reason: SunsetReason } {
  const upper = Math.max(s.mid, s.high);
  if (s.rain >= 0.5) return { level: 'poor', reason: 'rain' };
  if (s.low >= 70) return { level: 'poor', reason: 'lowDeck' };
  if (upper < 10 && s.low < 20) return { level: 'fair', reason: 'clear' };
  if (upper >= 20 && upper <= 80 && s.low < 40) return { level: 'great', reason: 'canvas' };
  if (upper >= 10 && s.low < 60) return { level: 'good', reason: 'someCloud' };
  return { level: 'fair', reason: 'mixed' };
}

export interface SunsetDay extends SunsetSky {
  date: string;
  /** Local sunset time, "YYYY-MM-DDTHH:MM". */
  sunset: string;
  level: SunsetLevel;
  reason: SunsetReason;
}

/** Pick the forecast hour nearest each day's sunset. Hourly arrays share the `time` index. */
export function sunsetDays(
  daily: { time: string[]; sunset: string[] },
  hourly: {
    time: string[];
    cloud_cover_low: (number | null)[];
    cloud_cover_mid: (number | null)[];
    cloud_cover_high: (number | null)[];
    precipitation: (number | null)[];
  },
): SunsetDay[] {
  const out: SunsetDay[] = [];
  daily.time.forEach((date, i) => {
    const sunset = daily.sunset[i];
    if (!sunset) return;
    const hh = Number(sunset.slice(11, 13));
    const mm = Number(sunset.slice(14, 16));
    const hour = mm >= 30 ? hh + 1 : hh;
    const key = `${date}T${String(Math.min(hour, 23)).padStart(2, '0')}:00`;
    const k = hourly.time.indexOf(key);
    if (k < 0) return;
    const v = (a: (number | null)[]) => a[k];
    const low = v(hourly.cloud_cover_low),
      mid = v(hourly.cloud_cover_mid),
      high = v(hourly.cloud_cover_high);
    if (low == null || mid == null || high == null) return;
    const sky = { low, mid, high, rain: v(hourly.precipitation) ?? 0 };
    out.push({ date, sunset, ...sky, ...rateSunset(sky) });
  });
  return out;
}
