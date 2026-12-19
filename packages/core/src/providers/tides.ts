/**
 * Tide predictions from NOAA CO-OPS (US coasts and territories). The browser fetches predictions
 * directly (CORS *); the nearest station comes from our database (public.tide_stations_near).
 * Heights are metres above Mean Lower Low Water (MLLW), the datum on US nautical charts.
 */
import { ProviderError } from '../types';

import { COOPS_DEFAULT_BASE } from '../endpoints';
export { COOPS_DEFAULT_BASE };
export const COOPS_APPLICATION = 'earth-space-intelligence';

export interface TideStation {
  id: string;
  name: string;
  state: string | null;
  lat: number;
  lon: number;
  reference: boolean;
  distanceKm: number;
}

export interface TideExtreme {
  time: string;
  heightM: number;
  type: 'high' | 'low';
}

/** NOAA writes many names in capitals ("HONOLULU"); show words in title case, keep mixed-case words. */
export function tidyStationName(name: string): string {
  return name.replace(/\b[A-Z][A-Z'.]+\b/g, (w) => (w.length <= 2 ? w : w.charAt(0) + w.slice(1).toLowerCase()));
}

export function parseTideStations(json: unknown): TideStation[] {
  if (!Array.isArray(json)) throw new ProviderError('schema', 'Tide station lookup came back in an unexpected format.');
  return (json as Record<string, unknown>[])
    .filter((r) => typeof r?.id === 'string' && typeof r.name === 'string' && typeof r.lat === 'number' && typeof r.lon === 'number')
    .map((r) => ({
      id: r.id as string,
      name: tidyStationName(r.name as string),
      state: typeof r.state === 'string' ? r.state : null,
      lat: r.lat as number,
      lon: r.lon as number,
      reference: r.reference === true,
      distanceKm: typeof r.distance_km === 'number' ? r.distance_km : NaN,
    }));
}

export function parseTidePredictions(json: unknown): TideExtreme[] {
  const o = (json ?? {}) as { predictions?: unknown; error?: { message?: unknown } };
  if (o.error) throw new ProviderError('http', `NOAA could not provide tide predictions: ${String(o.error.message ?? 'unknown error')}`);
  if (!Array.isArray(o.predictions)) throw new ProviderError('schema', 'NOAA tide predictions came back in an unexpected format.');
  const out: TideExtreme[] = [];
  for (const p of o.predictions as Record<string, unknown>[]) {
    const t = typeof p?.t === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(p.t) ? `${p.t.replace(' ', 'T')}:00Z` : null;
    const v = typeof p?.v === 'string' ? Number(p.v) : NaN;
    const type = p?.type === 'H' ? 'high' : p?.type === 'L' ? 'low' : null;
    if (!t || !Number.isFinite(v) || Math.abs(v) > 20 || !type) continue;
    out.push({ time: new Date(t).toISOString(), heightM: v, type });
  }
  return out.sort((a, b) => a.time.localeCompare(b.time));
}

const yyyymmdd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

/** High and low tides from 12 hours ago to about two days ahead, in UTC. */
export function tidePredictionsUrl(stationId: string, now: Date, base = COOPS_DEFAULT_BASE): string {
  const begin = new Date(now.getTime() - 12 * 3_600_000);
  const q = new URLSearchParams({
    station: stationId,
    product: 'predictions',
    datum: 'MLLW',
    time_zone: 'gmt',
    interval: 'hilo',
    units: 'metric',
    format: 'json',
    begin_date: yyyymmdd(begin),
    range: '72',
    application: COOPS_APPLICATION,
  });
  return `${base}?${q}`;
}

export async function fetchTidePredictions(stationId: string, now: Date, signal?: AbortSignal, base?: string): Promise<TideExtreme[]> {
  let res: Response;
  try {
    res = await fetch(tidePredictionsUrl(stationId, now, base), { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach NOAA Tides and Currents. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `NOAA Tides and Currents responded with an error (HTTP ${res.status}).`, res.status);
  return parseTidePredictions(await res.json());
}

/** The tide now: rising or falling, and the next high and low. */
export function tideNow(extremes: TideExtreme[], nowMs: number) {
  const next = extremes.find((e) => Date.parse(e.time) > nowMs) ?? null;
  const prev = [...extremes].reverse().find((e) => Date.parse(e.time) <= nowMs) ?? null;
  return {
    rising: next ? next.type === 'high' : null,
    next,
    prev,
    nextHigh: extremes.find((e) => Date.parse(e.time) > nowMs && e.type === 'high') ?? null,
    nextLow: extremes.find((e) => Date.parse(e.time) > nowMs && e.type === 'low') ?? null,
  };
}

export interface TidePoint {
  time: string;
  heightM: number;
}

/** Predicted water level every 30 minutes from 6 hours ago to three days ahead, for drawing the tide curve. */
export function tideCurveUrl(stationId: string, now: Date, base = COOPS_DEFAULT_BASE): string {
  const begin = new Date(now.getTime() - 6 * 3_600_000);
  const q = new URLSearchParams({
    station: stationId,
    product: 'predictions',
    datum: 'MLLW',
    time_zone: 'gmt',
    interval: '30',
    units: 'metric',
    format: 'json',
    begin_date: `${yyyymmdd(begin)} ${begin.toISOString().slice(11, 16)}`,
    range: '78',
    application: COOPS_APPLICATION,
  });
  return `${base}?${q}`;
}

/** { predictions: [{ t: "2026-12-19 06:30", v: "1.234" }] } in GMT. */
export function parseTideCurve(json: unknown): TidePoint[] {
  const rows = (json as { predictions?: unknown })?.predictions;
  if (!Array.isArray(rows)) {
    const msg = (json as { error?: { message?: string } })?.error?.message;
    throw new ProviderError('schema', msg ? `NOAA: ${msg}` : 'NOAA Tides and Currents returned an unexpected format.');
  }
  return rows.flatMap((r) => {
    const t = typeof (r as { t?: unknown }).t === 'string' ? (r as { t: string }).t : null;
    const v = Number((r as { v?: unknown }).v);
    return t && Number.isFinite(v) ? [{ time: `${t.replace(' ', 'T')}:00Z`, heightM: v }] : [];
  });
}

export async function fetchTideCurve(stationId: string, now: Date, signal?: AbortSignal, base?: string): Promise<TidePoint[]> {
  let res: Response;
  try {
    res = await fetch(tideCurveUrl(stationId, now, base), { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach NOAA Tides and Currents. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `NOAA Tides and Currents responded with an error (HTTP ${res.status}).`, res.status);
  return parseTideCurve(await res.json());
}
