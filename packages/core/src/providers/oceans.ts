/**
 * Ocean buoys (NOAA NDBC latest observations) and active tropical cyclones (NOAA NHC), both read from
 * compact copies our database refreshes every 30 minutes (neither source allows browser requests).
 */
import { haversineKm } from '../geo';

export interface BuoyObs {
  id: string;
  lat: number;
  lon: number;
  time: string;
  windDir: number | null;
  windMs: number | null;
  gustMs: number | null;
  waveM: number | null;
  wavePeriodS: number | null;
  airC: number | null;
  waterC: number | null;
  pressureHpa: number | null;
}
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function parseBuoys(body: unknown): BuoyObs[] {
  const b = body as { columns?: unknown; rows?: unknown };
  if (!Array.isArray(b?.columns) || !Array.isArray(b?.rows)) throw new Error('Unexpected buoy data');
  const ix = (name: string) => (b.columns as unknown[]).indexOf(name);
  const c = {
    id: ix('id'),
    lat: ix('lat'),
    lon: ix('lon'),
    time: ix('time'),
    windDir: ix('windDir'),
    windMs: ix('windMs'),
    gustMs: ix('gustMs'),
    waveM: ix('waveM'),
    wavePeriodS: ix('wavePeriodS'),
    airC: ix('airC'),
    waterC: ix('waterC'),
    pressureHpa: ix('pressureHpa'),
  };
  if (Object.values(c).some((i) => i < 0)) throw new Error('Buoy data is missing columns');
  const out: BuoyObs[] = [];
  for (const r of b.rows as unknown[][]) {
    if (!Array.isArray(r)) continue;
    const lat = num(r[c.lat]);
    const lon = num(r[c.lon]);
    const time = typeof r[c.time] === 'string' ? (r[c.time] as string) : null;
    if (lat === null || lon === null || !time || typeof r[c.id] !== 'string') continue;
    const o: BuoyObs = {
      id: r[c.id] as string,
      lat,
      lon,
      time: new Date(time).toISOString(),
      windDir: num(r[c.windDir]),
      windMs: num(r[c.windMs]),
      gustMs: num(r[c.gustMs]),
      waveM: num(r[c.waveM]),
      wavePeriodS: num(r[c.wavePeriodS]),
      airC: num(r[c.airC]),
      waterC: num(r[c.waterC]),
      pressureHpa: num(r[c.pressureHpa]),
    };
    // A station that reports nothing useful is left out.
    if (o.windMs === null && o.waveM === null && o.waterC === null && o.airC === null) continue;
    out.push(o);
  }
  return out;
}

/** Stations within maxKm of a place, nearest first, with their distance. */
export function buoysNear(buoys: BuoyObs[], lat: number, lon: number, maxKm = 250, limit = 4) {
  return buoys
    .map((b) => ({ ...b, distanceKm: haversineKm(lat, lon, b.lat, b.lon) }))
    .filter((b) => b.distanceKm <= maxKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export const msToMph = (ms: number) => ms * 2.236936;
export const msToKt = (ms: number) => ms * 1.943844;
export const mToFt = (m: number) => m * 3.28084;
export const cToF = (c: number) => (c * 9) / 5 + 32;

/** Plain description of sea state from significant wave height (WMO sea state code). */
export function seaState(waveM: number): string {
  if (waveM < 0.1) return 'calm';
  if (waveM < 0.5) return 'smooth';
  if (waveM < 1.25) return 'slight';
  if (waveM < 2.5) return 'moderate';
  if (waveM < 4) return 'rough';
  if (waveM < 6) return 'very rough';
  if (waveM < 9) return 'high';
  if (waveM < 14) return 'very high';
  return 'phenomenal';
}

export interface TropicalCyclone {
  id: string;
  basin: 'Atlantic' | 'Eastern Pacific' | 'Central Pacific' | 'Unknown';
  name: string;
  classification: string;
  kind: string;
  windKt: number | null;
  pressureMb: number | null;
  lat: number;
  lon: number;
  movementDir: number | null;
  movementMph: number | null;
  lastUpdate: string | null;
  advisoryNumber: string | null;
  advisoryUrl: string | null;
  graphicsUrl: string | null;
  hasWatchesWarnings: boolean;
  hasSurgeWarnings: boolean;
  category: number | null;
  /** NHC map slot (AT1..AT5, EP1..EP5, CP1..CP5): selects the storm's cone and track. */
  bin: string | null;
}

const KINDS: Record<string, string> = {
  HU: 'Hurricane',
  TS: 'Tropical storm',
  TD: 'Tropical depression',
  STS: 'Subtropical storm',
  SS: 'Subtropical storm',
  SD: 'Subtropical depression',
  PTC: 'Post-tropical cyclone',
  PC: 'Potential tropical cyclone',
  TY: 'Typhoon',
};

/** Saffir-Simpson category from 1-minute sustained wind in knots, or null below hurricane strength. */
export function saffirSimpson(kt: number): number | null {
  if (kt >= 137) return 5;
  if (kt >= 113) return 4;
  if (kt >= 96) return 3;
  if (kt >= 83) return 2;
  if (kt >= 64) return 1;
  return null;
}

const NHC_HOSTS = /^https:\/\/www\.nhc\.noaa\.gov\//;
export function parseStorms(body: unknown): TropicalCyclone[] {
  const list = (body as { storms?: unknown })?.storms;
  if (!Array.isArray(list)) throw new Error('Unexpected storm data');
  const out: TropicalCyclone[] = [];
  for (const s of list as Record<string, unknown>[]) {
    const lat = num(s.lat);
    const lon = num(s.lon);
    if (lat === null || lon === null || typeof s.name !== 'string') continue;
    const id = typeof s.id === 'string' ? s.id : '';
    const cls = typeof s.classification === 'string' ? s.classification : '';
    const windKt = num(s.windKt);
    const url = (v: unknown) => (typeof v === 'string' && NHC_HOSTS.test(v) ? v : null);
    out.push({
      id,
      basin: id.startsWith('al')
        ? 'Atlantic'
        : id.startsWith('ep')
          ? 'Eastern Pacific'
          : id.startsWith('cp')
            ? 'Central Pacific'
            : 'Unknown',
      name: s.name,
      classification: cls,
      kind: KINDS[cls] ?? 'Tropical cyclone',
      windKt,
      pressureMb: num(s.pressureMb),
      lat,
      lon,
      movementDir: num(s.movementDir),
      movementMph: num(s.movementMph),
      lastUpdate: typeof s.lastUpdate === 'string' ? s.lastUpdate : null,
      advisoryNumber: typeof s.advisoryNumber === 'string' ? s.advisoryNumber.replace(/^0+(?=\d)/, '') : null,
      bin: typeof s.bin === 'string' && /^(AT|EP|CP)[1-5]$/i.test(s.bin) ? s.bin.toUpperCase() : null,
      advisoryUrl: url(s.advisoryUrl),
      graphicsUrl: url(s.graphicsUrl),
      hasWatchesWarnings: s.hasWatchesWarnings === true,
      hasSurgeWarnings: s.hasSurgeWarnings === true,
      category: cls === 'HU' && windKt !== null ? saffirSimpson(windKt) : null,
    });
  }
  return out.sort((a, b) => (b.windKt ?? 0) - (a.windKt ?? 0));
}

/** Atlantic season 1 June – 30 November; eastern Pacific 15 May – 30 November. */
export function inHurricaneSeason(date: Date, basin: 'Atlantic' | 'Eastern Pacific'): boolean {
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  if (m === 10 || (m >= 5 && m <= 9)) return true;
  return basin === 'Eastern Pacific' && m === 4 && d >= 15;
}

/** One forecast position from the NHC: where the centre is expected, how strong, and when. */
export interface ForecastPoint {
  lat: number;
  lon: number;
  /** Hours after the advisory (0 is now). */
  tau: number;
  windKt: number | null;
  category: number | null;
  /** NHC's own short time label, e.g. "2 PM Wed", in the storm's local time. */
  label: string;
}

export interface StormForecast {
  /** GeoJSON geometries, simplified, longitude-latitude. */
  cone: unknown[];
  track: unknown[];
  past: unknown[];
  points: ForecastPoint[];
}

/** The cached cones and tracks, keyed by storm bin. Anything malformed is dropped. */
export function parseStormForecasts(body: unknown): Map<string, StormForecast> {
  const out = new Map<string, StormForecast>();
  const bins = (body as { bins?: Record<string, Record<string, unknown>> } | null)?.bins;
  if (!bins || typeof bins !== 'object') return out;
  const geoms = (v: unknown) =>
    Array.isArray(v) ? v.map((f) => (f as { geometry?: unknown })?.geometry).filter((g): g is object => !!g && typeof g === 'object') : [];
  for (const [bin, parts] of Object.entries(bins)) {
    if (!/^(AT|EP|CP)[1-5]$/.test(bin) || !parts) continue;
    const points: ForecastPoint[] = [];
    for (const f of Array.isArray(parts.points) ? parts.points : []) {
      const p = (f as { properties?: Record<string, unknown>; geometry?: { coordinates?: unknown } })?.properties ?? {};
      const c = (f as { geometry?: { coordinates?: unknown } })?.geometry?.coordinates;
      const lon = Array.isArray(c) ? Number(c[0]) : Number(p.lon);
      const lat = Array.isArray(c) ? Number(c[1]) : Number(p.lat);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const wind = Number(p.maxwind);
      const ss = Number(p.ssnum);
      points.push({
        lat,
        lon,
        tau: Number.isFinite(Number(p.tau)) ? Number(p.tau) : 0,
        windKt: Number.isFinite(wind) && wind > 0 ? wind : null,
        category: Number.isFinite(ss) && ss >= 1 && ss <= 5 ? ss : null,
        label: String(p.fldatelbl ?? p.datelbl ?? '').trim(),
      });
    }
    points.sort((a, b) => a.tau - b.tau);
    out.set(bin, { cone: geoms(parts.cone), track: geoms(parts.track), past: geoms(parts.past), points });
  }
  return out;
}
