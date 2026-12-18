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
import { SWPC_DEFAULT_BASE } from '../endpoints';
export { SWPC_DEFAULT_BASE };
export const SWPC_DIVISION_SLUG = 'space-weather';

export const swpcUrls = (base: string = SWPC_DEFAULT_BASE) => ({
  kp: `${base}/products/noaa-planetary-k-index.json`,
  kpForecast: `${base}/products/noaa-planetary-k-index-forecast.json`,
  solarWind: `${base}/json/rtsw/rtsw_wind_1m.json`,
  xrays: `${base}/json/goes/primary/xrays-1-day.json`,
  flares: `${base}/json/goes/primary/xray-flares-7-day.json`,
  ovation: `${base}/json/ovation_aurora_latest.json`,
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
  if (first !== null && typeof first === 'object')
    return json.filter((r): r is Row => r !== null && typeof r === 'object' && !Array.isArray(r));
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

function parseKpRows(
  json: unknown,
  product: string,
  fallback: KpKind,
  ctx: { fetchedAt: string; sourceUrl: string },
): SeriesResult<KpPoint> {
  const rows = swpcRows(json, product);
  const points: KpPoint[] = [];
  const rejected: RejectedRecord[] = [];
  rows.forEach((row, i) => {
    const time = parseSwpcTime(field(row, 'time_tag'));
    const kp = num(field(row, 'kp', 'kp_index', 'estimated_kp'));
    if (!time || kp === null || kp < 0 || kp > 9) {
      rejected.push({
        providerEventId: `${product}#${i}`,
        reason: !time ? 'Missing or unreadable time_tag.' : 'Kp missing or outside 0 to 9.',
      });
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

// ---------------------------------------------------------------------------------------------
// Solar X-rays and flares (GOES primary satellite). Flare classes come from the 0.1-0.8 nm flux:
// A < 1e-7 W/m², B < 1e-6, C < 1e-5, M < 1e-4, X above; the number is the multiple of the class floor.

export interface XrayPoint {
  time: string;
  /** 0.1-0.8 nm ("long") flux in W/m², the band flare classes are defined on. */
  fluxWm2: number;
}

const CLASS_FLOORS: [string, number][] = [
  ['X', 1e-4],
  ['M', 1e-5],
  ['C', 1e-6],
  ['B', 1e-7],
  ['A', 1e-8],
];

/** "C9.7" style class for a 0.1-0.8 nm flux, or null below the A floor or for bad input. */
export function flareClass(fluxWm2: number): string | null {
  if (!Number.isFinite(fluxWm2) || fluxWm2 <= 0) return null;
  for (const [letter, floor] of CLASS_FLOORS) {
    if (fluxWm2 >= floor) {
      const mult = Math.floor((fluxWm2 / floor) * 10) / 10;
      return `${letter}${letter === 'X' ? mult.toFixed(1).replace(/\.0$/, '') : mult.toFixed(1)}`;
    }
  }
  return null;
}

/** Flux in W/m² for a class string such as "M2.5" or "X10"; null if unreadable. */
export function classToFlux(cls: unknown): number | null {
  if (typeof cls !== 'string') return null;
  const m = /^([ABCMX])(\d+(?:\.\d+)?)$/.exec(cls.trim().toUpperCase());
  if (!m) return null;
  const floor = CLASS_FLOORS.find(([l]) => l === m[1])![1];
  return floor * Number(m[2]);
}

/** NOAA radio blackout scale for a peak 0.1-0.8 nm flux (R1 at M1, R2 at M5, R3 at X1, R4 at X10, R5 at X20). */
export function rScale(fluxWm2: number): { level: 0 | 1 | 2 | 3 | 4 | 5; label: string } {
  if (fluxWm2 >= 2e-3) return { level: 5, label: 'R5 extreme radio blackout' };
  if (fluxWm2 >= 1e-3) return { level: 4, label: 'R4 severe radio blackout' };
  if (fluxWm2 >= 1e-4) return { level: 3, label: 'R3 strong radio blackout' };
  if (fluxWm2 >= 5e-5) return { level: 2, label: 'R2 moderate radio blackout' };
  if (fluxWm2 >= 1e-5) return { level: 1, label: 'R1 minor radio blackout' };
  return { level: 0, label: 'No radio blackout' };
}

export function parseXrays(json: unknown, ctx: { fetchedAt: string; sourceUrl: string }): SeriesResult<XrayPoint> {
  const rows = swpcRows(json, 'xrays-1-day');
  const points: XrayPoint[] = [];
  const rejected: RejectedRecord[] = [];
  rows.forEach((row, i) => {
    if (field(row, 'energy') !== '0.1-0.8nm') return; // the short band is not used for classes
    const time = parseSwpcTime(field(row, 'time_tag'));
    const flux = num(field(row, 'flux'));
    if (!time || flux === null || flux <= 0 || flux > 1) {
      rejected.push({
        providerEventId: `xrays#${i}`,
        reason: !time ? 'Missing or unreadable time_tag.' : 'Flux missing or outside the physical range.',
      });
      return;
    }
    points.push({ time, fluxWm2: flux });
  });
  points.sort((a, b) => a.time.localeCompare(b.time));
  return { points, rejected, ...ctx };
}

export interface Flare {
  begin: string;
  peak: string | null;
  end: string | null;
  /** Peak class as NOAA reports it ("C9.7"); null while a flare is still rising. */
  peakClass: string | null;
  peakFluxWm2: number | null;
  /** True when NOAA has not yet reported an end time. */
  ongoing: boolean;
}

export function parseFlares(json: unknown, ctx: { fetchedAt: string; sourceUrl: string }): SeriesResult<Flare> {
  const rows = swpcRows(json, 'xray-flares-7-day');
  const points: Flare[] = [];
  const rejected: RejectedRecord[] = [];
  rows.forEach((row, i) => {
    const begin = parseSwpcTime(field(row, 'begin_time'));
    if (!begin) {
      rejected.push({ providerEventId: `flares#${i}`, reason: 'Missing or unreadable begin_time.' });
      return;
    }
    const cls = field(row, 'max_class');
    const peakClass = typeof cls === 'string' && classToFlux(cls) !== null ? cls.trim().toUpperCase() : null;
    const flux = num(field(row, 'max_xrlong'));
    const end = parseSwpcTime(field(row, 'end_time'));
    points.push({
      begin,
      peak: parseSwpcTime(field(row, 'max_time')),
      end,
      peakClass,
      peakFluxWm2: flux !== null && flux > 0 ? flux : peakClass ? classToFlux(peakClass) : null,
      ongoing: !end,
    });
  });
  points.sort((a, b) => a.begin.localeCompare(b.begin));
  return { points, rejected, ...ctx };
}

export async function fetchXrays(opts: FetchOptions = {}) {
  const sourceUrl = swpcUrls(opts.baseUrl).xrays;
  return parseXrays(await getSwpcJson(sourceUrl, opts), { fetchedAt: (opts.now?.() ?? new Date()).toISOString(), sourceUrl });
}
export async function fetchFlares(opts: FetchOptions = {}) {
  const sourceUrl = swpcUrls(opts.baseUrl).flares;
  return parseFlares(await getSwpcJson(sourceUrl, opts), { fetchedAt: (opts.now?.() ?? new Date()).toISOString(), sourceUrl });
}

/**
 * NOAA's OVATION aurora model: the chance (0 to 100 %) of aurora overhead on a 1-degree grid, for about an hour
 * ahead. Stored compactly: index (lon 0..359) * 181 + (lat + 90).
 */
export interface OvationGrid {
  observed: string;
  forecast: string;
  /** Percent chance, 0 to 100, Uint8 per cell. */
  cells: Uint8Array;
  /** Highest chance anywhere in each hemisphere. */
  maxNorth: number;
  maxSouth: number;
  sourceUrl: string;
}

export function parseOvation(json: unknown, sourceUrl = ''): OvationGrid {
  const o = json as Record<string, unknown> | null;
  const coords = o?.coordinates;
  if (!o || !Array.isArray(coords) || coords.length < 1000)
    throw new ProviderError('schema', 'The NOAA aurora model returned an unexpected format.');
  const cells = new Uint8Array(360 * 181);
  let maxNorth = 0;
  let maxSouth = 0;
  for (const c of coords) {
    if (!Array.isArray(c) || c.length < 3) continue;
    const lon = Math.round(Number(c[0]));
    const lat = Math.round(Number(c[1]));
    const v = Number(c[2]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || !Number.isFinite(v) || lon < 0 || lon > 359 || lat < -90 || lat > 90) continue;
    const p = Math.max(0, Math.min(100, Math.round(v)));
    cells[lon * 181 + lat + 90] = p;
    // Ignore the polar caps, where the model reports a constant background.
    if (lat >= 45 && lat <= 85) maxNorth = Math.max(maxNorth, p);
    if (lat <= -45 && lat >= -85) maxSouth = Math.max(maxSouth, p);
  }
  return {
    observed: String(o['Observation Time'] ?? ''),
    forecast: String(o['Forecast Time'] ?? ''),
    cells,
    maxNorth,
    maxSouth,
    sourceUrl,
  };
}

/** The model's chance of aurora overhead at a place (nearest grid cell). */
export function ovationAt(g: OvationGrid, lat: number, lon: number): number {
  const lo = ((Math.round(lon) % 360) + 360) % 360;
  const la = Math.max(-90, Math.min(90, Math.round(lat)));
  return g.cells[lo * 181 + la + 90] ?? 0;
}

/**
 * The best chance within `km` of a place: aurora high in the sky can be seen from several hundred kilometres
 * away, low on the horizon toward the pole.
 */
export function ovationNear(g: OvationGrid, lat: number, lon: number, km = 800): number {
  const dLat = km / 111;
  let best = 0;
  for (let la = Math.ceil(lat - dLat); la <= Math.floor(lat + dLat); la += 1) {
    if (la < -90 || la > 90) continue;
    const dLon = dLat / Math.max(0.1, Math.cos((la * Math.PI) / 180));
    for (let lo = Math.ceil(lon - dLon); lo <= Math.floor(lon + dLon); lo += 1) {
      const dy = (la - lat) * 111;
      const dx = (lo - lon) * 111 * Math.cos((la * Math.PI) / 180);
      if (dx * dx + dy * dy <= km * km) best = Math.max(best, ovationAt(g, la, lo));
    }
  }
  return best;
}

export async function fetchOvation(opts: FetchOptions = {}): Promise<OvationGrid> {
  const sourceUrl = swpcUrls(opts.baseUrl).ovation;
  return parseOvation(await getSwpcJson(sourceUrl, opts), sourceUrl);
}
