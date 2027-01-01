/**
 * Official NWS river forecasts for one gauge, from the National Water Prediction Service
 * (api.water.noaa.gov/nwps/v1/gauges/{lid}/stageflow, whose `forecast` series we read; the host the river cards already read).
 * NOAA data are US federal works (public domain). NWPS marks missing numbers with -999.
 */
import type { FloodGauge } from '@esi/core';

export interface ForecastPoint {
  time: string;
  value: number;
}
export interface GaugeForecast {
  issued: string | null;
  units: string;
  points: ForecastPoint[];
}

export const forecastUrl = (base: string, lid: string) => `${base}/gauges/${encodeURIComponent(lid.toUpperCase())}/stageflow`;

/** Accepts the single-series answer of /stageflow/forecast or the {observed, forecast} answer of /stageflow. */
export function parseForecast(json: unknown): GaugeForecast | null {
  const o = (json ?? {}) as Record<string, unknown>;
  const series = (Array.isArray(o.data) ? o : (o.forecast as Record<string, unknown> | undefined)) ?? null;
  if (!series || !Array.isArray(series.data)) return null;
  const points: ForecastPoint[] = [];
  for (const d of series.data as Record<string, unknown>[]) {
    const t = typeof d?.validTime === 'string' && !d.validTime.startsWith('0001') ? Date.parse(d.validTime) : NaN;
    const v = typeof d?.primary === 'number' && d.primary > -900 ? d.primary : null;
    if (Number.isFinite(t) && v !== null) points.push({ time: new Date(t).toISOString(), value: v });
  }
  points.sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
  if (points.length === 0) return null;
  const issuedMs = typeof series.issuedTime === 'string' ? Date.parse(series.issuedTime) : NaN;
  return {
    issued: Number.isFinite(issuedMs) && !String(series.issuedTime).startsWith('0001') ? new Date(issuedMs).toISOString() : null,
    units: typeof series.primaryUnits === 'string' && series.primaryUnits ? series.primaryUnits : 'ft',
    points,
  };
}

export type CrestLevel = 'major' | 'moderate' | 'minor' | 'action' | 'none' | 'unknown';

export function levelFor(v: number, t: FloodGauge['thresholds']): CrestLevel {
  if (!t || (t.flood === null && t.action === null)) return 'unknown';
  if (t.major !== null && v >= t.major) return 'major';
  if (t.moderate !== null && v >= t.moderate) return 'moderate';
  if (t.flood !== null && v >= t.flood) return 'minor';
  if (t.action !== null && v >= t.action) return 'action';
  return 'none';
}

export interface Crest {
  /** 'crest': peaks inside the forecast; 'falling': highest at the start; 'rising': still rising at the end. */
  shape: 'crest' | 'falling' | 'rising' | 'steady';
  peak: ForecastPoint;
  level: CrestLevel;
  /** First forecast time below flood stage after the peak, when the peak is at or above it. */
  belowFloodAt: string | null;
  last: ForecastPoint;
}

/** The highest forecast point still ahead (from `nowMs`), and how the river gets there. */
export function crestOf(f: GaugeForecast, thresholds: FloodGauge['thresholds'], nowMs: number): Crest | null {
  const ahead = f.points.filter((p) => Date.parse(p.time) >= nowMs - 3_600_000);
  if (ahead.length === 0) return null;
  let i = 0;
  ahead.forEach((p, k) => { if (p.value > ahead[i]!.value) i = k; });
  const peak = ahead[i]!, first = ahead[0]!, last = ahead[ahead.length - 1]!;
  const spread = Math.max(...ahead.map((p) => p.value)) - Math.min(...ahead.map((p) => p.value));
  const shape = spread < 0.05 ? 'steady' : i === 0 ? 'falling' : i === ahead.length - 1 && last.value > first.value ? 'rising' : 'crest';
  const flood = thresholds?.flood ?? null;
  const below = flood !== null && peak.value >= flood ? ahead.slice(i + 1).find((p) => p.value < flood) ?? null : null;
  return { shape, peak, level: levelFor(peak.value, thresholds), belowFloodAt: below?.time ?? null, last };
}
