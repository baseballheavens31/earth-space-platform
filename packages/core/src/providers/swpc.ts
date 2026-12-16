/**
 * NOAA Space Weather Prediction Center (SWPC) adapters.
 *
 * STATUS: written from SWPC documentation and Service Change Notice 26-21; NOT yet run against the
 * live service (the build sandbox cannot reach it). SCN 26-21 moved several products from
 * "first row is the header" arrays to arrays of objects (on or about 31 March 2026) and retired the
 * old products/solar-wind files in favour of json/rtsw/*. The notice names only `time_tag`, so every
 * other key is matched case-insensitively against the names used before the change. Both shapes are
 * accepted; anything else is a schema error, and bad rows are rejected, never guessed.
 */
import { ProviderError, type RejectedRecord } from '../types';
import type { FetchOptions } from './usgs';

export const SWPC_PROVIDER_ID = 'noaa-swpc';
export const SWPC_DEFAULT_BASE = 'https://services.swpc.noaa.gov';
export const SWPC_DIVISION_SLUG = 'space-weather';

export const swpcUrls = (base: string = SWPC_DEFAULT_BASE) => ({
  kp: `${base}/products/noaa-planetary-k-index.json`,
  kpForecast: `${base}/products/noaa-planetary-k-index-forecast.json`,
  solarWind: `${base}/json/rtsw/rtsw_wind_1m.json`,
});

type Row = Record<string, unknown>;

/** Accepts the pre-2026 "header row + value rows" arrays and the post-2026 arrays of objects. */
export function swpcRows(json: unknown, product: string): Row[] {
  if (!Array.isArray(json)) throw new ProviderError('schema', `${product}: expected a JSON array from SWPC.`);
  if (json.length === 0) return [];
  const first = json[0];
  if (Array.isArray(first)) {
    if (!first.every((k) => typeof k === 'string')) throw new ProviderError('schema', `${product}: header row was not a list of names.`);
    const keys = first as string[];
    return json.slice(1).map((r) => {
      const out: Row = {};
      if (Array.isArray(r)) keys.forEach((k, i) => (out[k] = r[i]));
      return out;
    });
  }
  if (first !== null && typeof first === 'object') return json.filter((r): r is Row => r !== null && typeof r === 'object' && !Array.isArray(r));
  throw new ProviderError('schema', `${product}: rows were neither header-style arrays nor objects.`);
}

function field(row: Row, ...names: string[]): unknown {
  for (const n of names) {
    const hit = Object.keys(row).find((k) => k.toLowerCase() === n.toLowerCase());
    if (hit !== undefined) return row[hit];
  }
  return undefined;
}

function num(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** SWPC time tags are UTC without a zone ("2026-12-16 03:00:00.000" or "2026-12-16T03:00:00"). */
export function parseSwpcTime(v: unknown): string | null {
  if (typeof v !== 'string' || v.trim() === '') return null;
  let s = v.trim().replace(' ', 'T');
  if (!/[zZ]|[+-]\d\d:?\d\d$/.test(s)) s += 'Z';
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

export type KpKind = 'observed' | 'estimated' | 'predicted';

export interface KpPoint {
  time: string;
  kp: number;
  kind: KpKind;
  /** NOAA G-scale label if SWPC supplied one ("G1"), otherwise null. */
  noaaScale: string | null;
}

export interface SeriesResult<T> {
  points: T[];
  rejected: RejectedRecord[];
  fetchedAt: string;
  sourceUrl: string;
}

function kindOf(v: unknown, fallback: KpKind): KpKind {
  const s = typeof v === 'string' ? v.toLowerCase() : '';
  if (s.startsWith('obs')) return 'observed';
  if (s.startsWith('est')) return 'estimated';
  if (s.startsWith('pred')) return 'predicted';
  return fallback;
}

function parseKpRows(json: unknown, product: string, fallback: KpKind, ctx: { fetchedAt: string; sourceUrl: string }): SeriesResult<KpPoint> {
  const rows = swpcRows(json, product);
  const points: KpPoint[] = [];
  const rejected: RejectedRecord[] = [];
  rows.forEach((row, i) => {
    const time = parseSwpcTime(field(row, 'time_tag'));
    const kp = num(field(row, 'kp', 'kp_index', 'estimated_kp'));
    if (!time || kp === null || kp < 0 || kp > 9) {
      rejected.push({ providerEventId: `${product}#${i}`, reason: !time ? 'Missing or unreadable time_tag.' : 'Kp missing or outside 0 to 9.' });
      return;
    }
    const scale = field(row, 'noaa_scale');
    points.push({ time, kp, kind: kindOf(field(row, 'observed'), fallback), noaaScale: typeof scale === 'string' && scale ? scale : null });
  });
  points.sort((a, b) => a.time.localeCompare(b.time));
  return { points, rejected, ...ctx };
}

export const parseKpObserved = (json: unknown, ctx: { fetchedAt: string; sourceUrl: string }) =>
  parseKpRows(json, 'noaa-planetary-k-index', 'estimated', ctx);
export const parseKpForecast = (json: unknown, ctx: { fetchedAt: string; sourceUrl: string }) =>
  parseKpRows(json, 'noaa-planetary-k-index-forecast', 'predicted', ctx);

export interface SolarWindPoint {
  time: string;
  speedKmS: number | null;
  densityPerCm3: number | null;
}

/**
 * rtsw_wind_1m.json: one row per minute per spacecraft. Keep rows flagged active when the flag
 * exists (SWPC marks which spacecraft is the operational source); otherwise keep all.
 */
export function parseSolarWind(json: unknown, ctx: { fetchedAt: string; sourceUrl: string }): SeriesResult<SolarWindPoint> {
  const rows = swpcRows(json, 'rtsw_wind_1m');
  const hasActive = rows.some((r) => field(r, 'active') !== undefined);
  const byTime = new Map<string, SolarWindPoint>();
  const rejected: RejectedRecord[] = [];
  rows.forEach((row, i) => {
    if (hasActive) {
      const a = field(row, 'active');
      if (!(a === true || a === 1 || a === '1' || a === 'true')) return;
    }
    const time = parseSwpcTime(field(row, 'time_tag'));
    const speed = num(field(row, 'proton_speed', 'speed'));
    const density = num(field(row, 'proton_density', 'density'));
    if (!time) {
      rejected.push({ providerEventId: `rtsw_wind_1m#${i}`, reason: 'Missing or unreadable time_tag.' });
      return;
    }
    // Physically implausible values are dropped rather than plotted.
    const okSpeed = speed !== null && speed > 100 && speed < 3500 ? speed : null;
    const okDensity = density !== null && density >= 0 && density < 500 ? density : null;
    if (okSpeed === null && okDensity === null) return;
    byTime.set(time, { time, speedKmS: okSpeed, densityPerCm3: okDensity });
  });
  const points = [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
  return { points, rejected, ...ctx };
}

/**
 * NOAA geomagnetic storm scale from Kp. SWPC: Kp 5 = G1, 6 = G2, 7 = G3, 8 and 9- = G4, 9o = G5.
 * Decimal Kp encodes thirds (5- = 4.67, 9- = 8.67, 9o = 9.00).
 */
export function gScale(kp: number): { level: 0 | 1 | 2 | 3 | 4 | 5; label: string } {
  if (kp >= 9) return { level: 5, label: 'G5 extreme storm' };
  const r = Math.round(kp);
  if (r >= 8) return { level: 4, label: 'G4 severe storm' };
  if (r === 7) return { level: 3, label: 'G3 strong storm' };
  if (r === 6) return { level: 2, label: 'G2 moderate storm' };
  if (r === 5) return { level: 1, label: 'G1 minor storm' };
  if (r === 4) return { level: 0, label: 'Active, below storm level' };
  return { level: 0, label: 'Quiet to unsettled' };
}

async function getSwpcJson(url: string, opts: FetchOptions): Promise<unknown> {
  const doFetch = opts.fetch ?? globalThis.fetch;
  let res: Response;
  try {
    res = await doFetch(url, { signal: opts.signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the NOAA space weather service. Check your connection and try again.');
  }
  if (res.status === 404) throw new ProviderError('not-found', 'NOAA no longer publishes this product at this address.', 404);
  if (!res.ok) throw new ProviderError('http', `The NOAA space weather service responded with an error (HTTP ${res.status}).`, res.status);
  try {
    return await res.json();
  } catch {
    throw new ProviderError('schema', 'The NOAA space weather service returned a response that was not valid JSON.');
  }
}

export async function fetchKp(opts: FetchOptions = {}) {
  const sourceUrl = swpcUrls(opts.baseUrl).kp;
  return parseKpObserved(await getSwpcJson(sourceUrl, opts), { fetchedAt: (opts.now?.() ?? new Date()).toISOString(), sourceUrl });
}
export async function fetchKpForecast(opts: FetchOptions = {}) {
  const sourceUrl = swpcUrls(opts.baseUrl).kpForecast;
  return parseKpForecast(await getSwpcJson(sourceUrl, opts), { fetchedAt: (opts.now?.() ?? new Date()).toISOString(), sourceUrl });
}
export async function fetchSolarWind(opts: FetchOptions = {}) {
  const sourceUrl = swpcUrls(opts.baseUrl).solarWind;
  return parseSolarWind(await getSwpcJson(sourceUrl, opts), { fetchedAt: (opts.now?.() ?? new Date()).toISOString(), sourceUrl });
}
