import { gScale, type KpPoint, type SolarWindPoint } from '@esi/core';

/**
 * One Kp timeline: history from the observed product, then anything later from the forecast
 * product (its latest estimated values and the official 3-day prediction).
 */
export function mergeKp(observed: KpPoint[] | null, forecast: KpPoint[] | null): KpPoint[] {
  const hist = observed ?? [];
  const lastHist = hist.length ? hist[hist.length - 1]!.time : '';
  const later = (forecast ?? []).filter((p) => p.time > lastHist);
  if (!observed) return forecast ?? [];
  return [...hist, ...later];
}

/**
 * True when a value is a look ahead rather than a measurement: NOAA "predicted" values, and any
 * period that has not started yet. (Live data showed NOAA labelling the next few 3-hour periods
 * "estimated" even though they lie in the future.)
 */
export function isForecast(p: KpPoint, nowMs: number): boolean {
  return p.kind === 'predicted' || Date.parse(p.time) > nowMs;
}

/** Latest value for a period that has already started and is not a prediction. */
export function latestKp(points: KpPoint[], nowMs: number): KpPoint | null {
  for (let i = points.length - 1; i >= 0; i -= 1) if (!isForecast(points[i]!, nowMs)) return points[i]!;
  return null;
}

export function forecastPeak(points: KpPoint[], nowMs: number): KpPoint | null {
  return points.filter((p) => isForecast(p, nowMs)).reduce<KpPoint | null>((a, p) => (!a || p.kp > a.kp ? p : a), null);
}

export function activityWord(kp: number): string {
  const g = gScale(kp);
  if (g.level >= 1) return `at storm level (${g.label})`;
  if (Math.round(kp) === 4) return 'active, just below storm level';
  if (Math.round(kp) === 3) return 'unsettled';
  return 'quiet';
}

/** Kp is written in thirds: 4.67 is "5-", 5.00 is "5o", 5.33 is "5+". */
export function kpThirds(kp: number): string {
  const whole = Math.round(kp);
  const d = Math.round((kp - whole) * 3);
  return `${whole}${d < 0 ? '-' : d > 0 ? '+' : 'o'}`;
}

export function latestWind(points: SolarWindPoint[]): SolarWindPoint | null {
  for (let i = points.length - 1; i >= 0; i -= 1) if (points[i]!.speedKmS !== null) return points[i]!;
  return null;
}

/** Average speed over the last N minutes, ignoring gaps. */
export function meanSpeed(points: SolarWindPoint[], lastMinutes: number, nowMs: number): number | null {
  const since = nowMs - lastMinutes * 60_000;
  const v = points.filter((p) => Date.parse(p.time) >= since && p.speedKmS !== null).map((p) => p.speedKmS as number);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}
