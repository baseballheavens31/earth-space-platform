/**
 * Live river and stream gauges from the USGS Water Data OGC API (api.waterdata.usgs.gov, CORS *, no key at low
 * volume). For a box around a place: the latest discharge (00060, ft³/s) and gage height (00065, ft) at each
 * USGS stream gauge, its name, and on request the last 7 days at one gauge.
 */
import { ProviderError } from '../types';

export const USGS_WATER_DEFAULT_BASE = 'https://api.waterdata.usgs.gov/ogcapi/v1';
export type WaterParam = '00060' | '00065';

export interface GaugeLatest {
  id: string;
  lat: number;
  lon: number;
  param: WaterParam;
  value: number;
  unit: string;
  time: string;
}
export interface GaugeSite {
  id: string;
  name: string;
  state: string | null;
}

const box = (lat: number, lon: number, km: number) => {
  const dLat = km / 111;
  const dLon = km / (111 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  return [lon - dLon, lat - dLat, lon + dLon, lat + dLat].map((v) => v.toFixed(3)).join(',');
};

export const latestUrl = (base: string, lat: number, lon: number, km: number, param: WaterParam) =>
  `${base}/collections/latest-continuous/items?f=json&bbox=${box(lat, lon, km)}&parameter_code=${param}&limit=500`;
export const sitesUrl = (base: string, lat: number, lon: number, km: number) =>
  `${base}/collections/monitoring-locations/items?f=json&bbox=${box(lat, lon, km)}&site_type_code=ST&agency_code=USGS&limit=1000&properties=monitoring_location_name,state_name`;
export const weekUrl = (base: string, id: string, param: WaterParam) =>
  `${base}/collections/continuous/items?f=json&monitoring_location_id=${encodeURIComponent(id)}&parameter_code=${param}&time=P7D&limit=2000`;

const feats = (json: unknown): { properties?: Record<string, unknown>; geometry?: { coordinates?: unknown[] }; id?: unknown }[] => {
  const f = (json as { features?: unknown })?.features;
  if (!Array.isArray(f)) throw new ProviderError('schema', 'River gauge data came back in an unexpected format.');
  return f as never;
};

/** Latest readings, keeping only those newer than `maxAgeMs` (some gauges' "latest" value is months old). */
export function parseLatest(json: unknown, now: number, maxAgeMs = 2 * 86_400_000): GaugeLatest[] {
  const out: GaugeLatest[] = [];
  for (const f of feats(json)) {
    const p = f.properties ?? {};
    const c = f.geometry?.coordinates;
    const value = Number(p.value);
    const t = Date.parse(String(p.time));
    const param = p.parameter_code;
    if (typeof p.monitoring_location_id !== 'string' || !Array.isArray(c) || typeof c[0] !== 'number' || typeof c[1] !== 'number') continue;
    if ((param !== '00060' && param !== '00065') || !Number.isFinite(value) || !Number.isFinite(t) || now - t > maxAgeMs || value <= -999) continue;
    // Many gauges report several time series for one parameter; keep the newest.
    const prev = out.findIndex((x) => x.id === p.monitoring_location_id && x.param === param);
    const row: GaugeLatest = { id: p.monitoring_location_id, lat: c[1], lon: c[0], param, value, unit: String(p.unit_of_measure ?? ''), time: new Date(t).toISOString() };
    if (prev < 0) out.push(row);
    else if (Date.parse(out[prev]!.time) < t) out[prev] = row;
  }
  return out;
}

/** "POTOMAC RIVER NEAR WASH, DC LITTLE FALLS PUMP STA" → "Potomac River near Wash, DC Little Falls Pump Sta" */
export function tidyUsgsName(s: string): string {
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/\b(Near|At|Above|Below|Of|And|The|In|On)\b/g, (w) => w.toLowerCase())
    .replace(/,\s*([a-z]{2})\b/gi, (_, st: string) => `, ${st.toUpperCase()}`)
    .replace(/^./, (c) => c.toUpperCase());
}

export function parseSites(json: unknown): Map<string, GaugeSite> {
  const out = new Map<string, GaugeSite>();
  for (const f of feats(json)) {
    const p = f.properties ?? {};
    if (typeof f.id !== 'string' || typeof p.monitoring_location_name !== 'string') continue;
    out.set(f.id, { id: f.id, name: tidyUsgsName(p.monitoring_location_name), state: typeof p.state_name === 'string' ? p.state_name : null });
  }
  return out;
}

/** The last 7 days at one gauge, oldest first. */
export function parseWeek(json: unknown): { t: number; v: number }[] {
  return feats(json)
    .map((f) => ({ t: Date.parse(String(f.properties?.time)), v: Number(f.properties?.value) }))
    .filter((x) => Number.isFinite(x.t) && Number.isFinite(x.v) && x.v > -999)
    .sort((a, b) => a.t - b.t);
}

async function getJson(url: string, what: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/geo+json, application/json' } });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', `Could not reach the USGS for ${what}.`);
  }
  if (res.status === 429) throw new ProviderError('http', 'The USGS is limiting requests right now. Try again in a minute.', 429);
  if (!res.ok) throw new ProviderError('http', `The USGS responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

export interface NearbyGauge extends GaugeSite {
  lat: number;
  lon: number;
  distanceKm: number;
  flow: GaugeLatest | null;
  height: GaugeLatest | null;
}

const km = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

/** USGS stream gauges reporting in the last two days within `radiusKm`, nearest first. */
export async function fetchUsgsGaugesNear(lat: number, lon: number, radiusKm: number, opts: { baseUrl?: string; signal?: AbortSignal; now?: number } = {}): Promise<NearbyGauge[]> {
  const base = opts.baseUrl ?? USGS_WATER_DEFAULT_BASE;
  const now = opts.now ?? Date.now();
  const [flowJ, heightJ, sitesJ] = await Promise.all([
    getJson(latestUrl(base, lat, lon, radiusKm, '00060'), 'river flow', opts.signal),
    getJson(latestUrl(base, lat, lon, radiusKm, '00065'), 'river levels', opts.signal),
    getJson(sitesUrl(base, lat, lon, radiusKm), 'gauge names', opts.signal),
  ]);
  const sites = parseSites(sitesJ);
  const readings = [...parseLatest(flowJ, now), ...parseLatest(heightJ, now)];
  const byId = new Map<string, NearbyGauge>();
  for (const r of readings) {
    const site = sites.get(r.id);
    if (!site) continue;
    const g = byId.get(r.id) ?? { ...site, lat: r.lat, lon: r.lon, distanceKm: km(lat, lon, r.lat, r.lon), flow: null, height: null };
    if (r.param === '00060') g.flow = r;
    else g.height = r;
    byId.set(r.id, g);
  }
  return [...byId.values()].filter((g) => g.distanceKm <= radiusKm).sort((a, b) => a.distanceKm - b.distanceKm);
}

export async function fetchGaugeWeek(id: string, param: WaterParam, opts: { baseUrl?: string; signal?: AbortSignal } = {}) {
  return parseWeek(await getJson(weekUrl(opts.baseUrl ?? USGS_WATER_DEFAULT_BASE, id, param), 'the last week', opts.signal));
}
