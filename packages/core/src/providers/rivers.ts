/**
 * River and stream gauges with flood categories, from the NWS National Water Prediction Service
 * (api.water.noaa.gov/nwps). Read by the browser (CORS *) for a box around a place.
 * NWPS marks missing numbers with -999 and missing times with 0001-01-01.
 */
import { ProviderError } from '../types';

import { NWPS_DEFAULT_BASE } from '../endpoints';
export { NWPS_DEFAULT_BASE };

export type FloodCategory = 'major' | 'moderate' | 'minor' | 'action' | 'no_flooding' | 'not_defined' | 'unknown';
const LEVELS: FloodCategory[] = ['major', 'moderate', 'minor', 'action'];

export interface GaugeReading {
  value: number;
  unit: string;
  time: string;
  category: FloodCategory;
}
export interface RiverGauge {
  id: string;
  name: string;
  state: string | null;
  lat: number;
  lon: number;
  distanceKm: number;
  observed: GaugeReading | null;
  forecast: GaugeReading | null;
}

const category = (v: unknown): FloodCategory | null => {
  if (typeof v !== 'string') return null;
  if ((LEVELS as string[]).includes(v) || v === 'no_flooding' || v === 'not_defined') return v as FloodCategory;
  return null; // obs_not_current, fcst_not_current, out_of_service and anything new: no usable reading
};

function reading(r: unknown): GaugeReading | null {
  const o = (r ?? {}) as Record<string, unknown>;
  const cat = category(o.floodCategory);
  const value = typeof o.primary === 'number' && o.primary > -900 ? o.primary : null;
  const t = typeof o.validTime === 'string' && !o.validTime.startsWith('0001') ? Date.parse(o.validTime) : NaN;
  if (cat === null || value === null || !Number.isFinite(t)) return null;
  return {
    value,
    unit: typeof o.primaryUnit === 'string' && o.primaryUnit ? o.primaryUnit : 'ft',
    time: new Date(t).toISOString(),
    category: cat,
  };
}

const SMALL: Record<string, string> = {
  AT: 'at',
  OF: 'of',
  ON: 'on',
  IN: 'in',
  AND: 'and',
  THE: 'the',
  NR: 'near',
  ABV: 'above',
  BLW: 'below',
  BL: 'below',
  AB: 'above',
};

/**
 * NWS gauge names are often in capitals ("N BRANCH LITTLE HUNTING CREEK NR GUM SPRINGS, VA"). Words
 * are put in title case, short joining words and gauge abbreviations become lower-case words, and a
 * two-letter state code after the last comma is kept.
 */
export function tidyGaugeName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ').trim();
  const letters = name.replace(/[^A-Za-z]/g, '');
  if (!letters || letters !== letters.toUpperCase()) return name.replace(/\bNR\b/g, 'near');
  const lastComma = name.lastIndexOf(',');
  return name.replace(/[A-Za-z']+/g, (w, offset: number) => {
    if (offset > lastComma && lastComma >= 0 && w.length === 2) return w; // state code
    if (offset > 0 && SMALL[w]) return SMALL[w];
    return w.charAt(0) + w.slice(1).toLowerCase();
  });
}

const km = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

/** Gauges with a current observation, nearest first. */
export function parseGauges(json: unknown, lat: number, lon: number): RiverGauge[] {
  const list = ((json ?? {}) as { gauges?: unknown }).gauges;
  if (!Array.isArray(list)) throw new ProviderError('schema', 'River gauges came back in an unexpected format.');
  const out: RiverGauge[] = [];
  for (const g of list as Record<string, unknown>[]) {
    const id = typeof g?.lid === 'string' ? g.lid.trim() : '';
    const name = typeof g?.name === 'string' ? tidyGaugeName(g.name) : '';
    if (!/^[A-Z0-9]{4,6}$/.test(id) || !name || typeof g.latitude !== 'number' || typeof g.longitude !== 'number') continue;
    const st = (g.status ?? {}) as Record<string, unknown>;
    const observed = reading(st.observed);
    if (!observed) continue;
    out.push({
      id,
      name,
      state:
        typeof (g.state as { abbreviation?: unknown })?.abbreviation === 'string'
          ? (g.state as { abbreviation: string }).abbreviation
          : null,
      lat: g.latitude,
      lon: g.longitude,
      distanceKm: km(lat, lon, g.latitude, g.longitude),
      observed,
      forecast: reading(st.forecast),
    });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm);
}

/** Highest flood level now or forecast, for ordering and headlines. */
export const floodRank = (c: FloodCategory | undefined | null) => (c ? (LEVELS.includes(c) ? 4 - LEVELS.indexOf(c) : 0) : 0);

export const gaugesUrl = (lat: number, lon: number, halfDeg = 0.25, base = NWPS_DEFAULT_BASE) => {
  const q = new URLSearchParams({
    'bbox.xmin': (lon - halfDeg / Math.max(0.2, Math.cos((lat * Math.PI) / 180))).toFixed(3),
    'bbox.ymin': (lat - halfDeg).toFixed(3),
    'bbox.xmax': (lon + halfDeg / Math.max(0.2, Math.cos((lat * Math.PI) / 180))).toFixed(3),
    'bbox.ymax': (lat + halfDeg).toFixed(3),
    srid: 'EPSG_4326',
  });
  return `${base}/gauges?${q}`;
};

export async function fetchGaugesNear(lat: number, lon: number, signal?: AbortSignal, base = NWPS_DEFAULT_BASE): Promise<RiverGauge[]> {
  let res: Response;
  try {
    res = await fetch(gaugesUrl(lat, lon, 0.25, base), { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the National Water Prediction Service. Check your connection and try again.');
  }
  if (!res.ok)
    throw new ProviderError('http', `The National Water Prediction Service responded with an error (HTTP ${res.status}).`, res.status);
  return parseGauges(await res.json(), lat, lon);
}
